import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import data from "../data/paper.json";
import referenceDataRaw from "../data/ references.json";
import "../styles/linearView.css";

type RefItem = {
  id: string;
  title: string;
  content: string;
  url?: string | string[];
};

const referenceData: Record<string, RefItem> =
  referenceDataRaw as Record<string, RefItem>;

const LinearView: React.FC = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const sectionId = params.get("section");

  const [selectedReference, setSelectedReference] = useState<RefItem | null>(
    null
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const centerRef = useRef<HTMLDivElement | null>(null);

  const tocItems = useMemo(
    () =>
      (data.sections || []).map((s: { id: string; title: string }) => ({
        id: s.id,
        text: s.title,
      })),
    []
  );

  // 初始跳转
  useEffect(() => {
    if (!sectionId) return;
    const container = centerRef.current || document;
    const target = (container as HTMLElement).querySelector?.(
      `#${CSS.escape(sectionId)}`
    ) as HTMLElement | null;
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [sectionId]);

  // ScrollSpy
  useEffect(() => {
    const container = centerRef.current;
    if (!container) return;

    const sections = Array.from(
      container.querySelectorAll<HTMLElement>(".section-block")
    );

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort(
            (a, b) =>
              a.target.getBoundingClientRect().top -
              b.target.getBoundingClientRect().top
          );
        if (visible[0]) setActiveId((visible[0].target as HTMLElement).id);
      },
      { root: container, rootMargin: "0px 0px -60% 0px", threshold: 0 }
    );

    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const handleJump = (id: string) => {
    const container = centerRef.current;
    if (!container) return;
    const target = container.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  // 把 url 统一转成数组
  const getUrls = (ref: RefItem | null): string[] => {
    if (!ref?.url) return [];
    return Array.isArray(ref.url) ? ref.url : [ref.url];
  };

  return (
    <div className="linear-view-container">
      {/* 顶部标题 */}
      <header className="page-header">
        <div className="title-box">Paper Title:  {data.title || "Main Paper"}</div>
      </header>

      {/* 三栏布局 */}
      <div className="three-col-layout">
        {/* 左侧目录 */}
        <aside className="left-nav">
          <div className="panel">
            <div className="panel-title">Structure</div>
            <nav className="toc" aria-label="Document outline">
              <ul>
                {tocItems.map((it) => (
                  <li
                    key={it.id}
                    className={[
                      "toc-item",
                      activeId === it.id ? "active" : "",
                    ].join(" ")}
                  >
                    <button
                      className="toc-link"
                      onClick={() => handleJump(it.id)}
                      aria-current={activeId === it.id ? "true" : "false"}
                    >
                      {it.text}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>

        {/* 中间正文 */}
        <main className="main-layer panel scrollable" ref={centerRef}>
          <h1 className="layer-title">📄 Main Paper</h1>
          {data.sections.map(
            (section: { id: string; title: string; content: string }) => (
              <section
                key={section.id}
                id={section.id}
                className="section-block"
                tabIndex={-1}
              >
                <h2 className="section-title">{section.title}</h2>
                <p className="section-content">
                  {section.content.split(/(\[\d+\])/g).map(
                    (part: string, index: number) => {
                      const m = part.match(/\[(\d+)\]/);
                      if (m) {
                        const refId = m[1];
                        return (
                          <button
                            key={index}
                            className="reference-link"
                            onClick={() => {
                              const refData = referenceData[refId];
                              if (refData) setSelectedReference(refData);
                            }}
                            title={`Open reference [${refId}]`}
                          >
                            [{refId}]
                          </button>
                        );
                      }
                      return <React.Fragment key={index}>{part}</React.Fragment>;
                    }
                  )}
                </p>
              </section>
            )
          )}
        </main>

        {/* 右侧引用 */}
        <aside className="secondary-layer panel scrollable">
          <h2 className="layer-title">🔗 Cited Content</h2>

          {selectedReference ? (
            <>
              <div className="reference-box">
                <h3 className="reference-title">{selectedReference.title}</h3>
                <p className="reference-content">
                  {selectedReference.content}
                </p>
              </div>

              {/* 直达链接 */}
              {getUrls(selectedReference).length > 0 && (
                <div className="quick-links">
                  <div className="quick-links-title">Direct Links</div>
                  <ul className="quick-links-list">
                    {getUrls(selectedReference).map((u, idx) => (
                      <li key={idx}>
                        <a
                          className="quick-link"
                          href={u}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={u}
                        >
                          Link {idx + 1}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <p className="placeholder-text">
              Click a reference to view its content here.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
};

export default LinearView;