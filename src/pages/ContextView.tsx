import React, { useEffect, useRef, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import type { ForceGraphMethods } from "react-force-graph-2d";
import type { NodeObject } from "react-force-graph-2d";
import { useNavigate } from "react-router-dom";
import data from "../data/paper.json";
import "../styles/graphBackground.css";

type GraphNode = {
  id: string;
  name: string;
  summary?: string;
  keywords?: string[]; 
  x?: number;
  y?: number;
  color?: string;
};

type GraphLink = {
  source: string;
  target: string;
  label?: string;
};
//标题
const title = data.title || "Untitled";

const ContextView: React.FC = () => {
  const fgRef = useRef<ForceGraphMethods<NodeObject<GraphNode>>>(null!);
  const tooltipNodeRef = useRef<GraphNode | null>(null); // 👈 保存 tooltip 当前数据
  const tooltipElRef = useRef<HTMLDivElement | null>(null);
  const mousePosRef = useRef({ x: 0, y: 0 });
  const [searchTerm, setSearchTerm] = useState("");

  const navigate = useNavigate();

  const colors = ["#69c", "#c96", "#6c9", "#f66"];

  const nodes: GraphNode[] = data.sections.map((section, index) => ({
    id: section.id.toString(),
    name: section.title,
    summary: section.summary,
    keywords: section.keywords, 
    color: colors[index % colors.length],
  }));

  const links: GraphLink[] = data.links.map((link) => ({
    source: link.source.toString(),
    target: link.target.toString(),
    label: link.label || "",
  }));

// ✅ 搜索过滤逻辑（组件内部）
const filteredNodes = nodes.filter((node) => {
  const keywordMatch = node.keywords?.some((kw: string) =>
    kw.toLowerCase().includes(searchTerm)
  );
  const titleMatch = node.name.toLowerCase().includes(searchTerm);
  const summaryMatch = node.summary?.toLowerCase().includes(searchTerm);
  return keywordMatch || titleMatch || summaryMatch;
});

const filteredNodeIds = new Set(filteredNodes.map((n) => n.id));
const filteredLinks = links.filter(
  (link) =>
    filteredNodeIds.has(link.source.toString()) &&
    filteredNodeIds.has(link.target.toString())
);

  
const graphData = { nodes: filteredNodes, links: filteredLinks }

  useEffect(() => {
    if (fgRef.current) {
      fgRef.current.d3Force("charge")?.strength(-80);
      fgRef.current.d3Force("link")?.distance(100);
    }
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePosRef.current = { x: e.clientX, y: e.clientY };

      const tooltip = tooltipElRef.current;
      if (tooltip && tooltipNodeRef.current) {
        tooltip.style.left = `${e.clientX + 12}px`;
        tooltip.style.top = `${e.clientY + 12}px`;
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <div style={{ width: "100%", height: "100vh", backgroundColor: "#f8f8f8" }}>
      {/* 顶部固定标题 */}
      <div className="page-title">
      <div className="paper-context-label">🔖 Currently Reading:</div>
  <div className="paper-main-title">“{title}”</div>
</div>
<div className="header-right">
    <input
      className="graph-search-box"
      type="text"
      placeholder="Search..."
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
    />
    <span style={{ marginLeft: '8px', fontSize: '18px', color: '#888' }}>🔍</span>
  </div>
{searchTerm && (
  <div className="search-feedback">
    {filteredNodes.length > 0 ? (
      <p>
        🔍 <strong>{filteredNodes.length}</strong> result
        {filteredNodes.length > 1 ? "s" : ""} found for "<em>{searchTerm}</em>"
      </p>
    ) : (
      <p>No matches found for "<em>{searchTerm}</em>"</p>
    )}
  </div>
)}
      <div className="graph-container">
        <ForceGraph2D
          ref={fgRef}
          graphData={graphData}
          linkLabel="label"
          nodeLabel={() => ''}
          nodeAutoColorBy="id"
          nodeRelSize={9}
          linkDirectionalArrowLength={6}
          linkDirectionalArrowRelPos={1}
          linkCurvature={0.25}
          cooldownTicks={600}
          onNodeHover={(node) => {
            const tooltip = tooltipElRef.current;
          
            if (!node) {
              // 鼠标离开时隐藏 tooltip
              tooltipNodeRef.current = null;
              if (tooltip) {
                tooltip.style.display = "none";
                tooltip.innerHTML = "";
              }
              return;
            }
          
            const nodeId = node.id.toString();
            if (tooltipNodeRef.current?.id === nodeId) return;
          
            const matched = nodes.find((n) => n.id === nodeId);
            if (!matched) return;
          
            tooltipNodeRef.current = matched;
          
            if (tooltip) {
              tooltip.style.display = "block";
              tooltip.innerHTML = `
                <strong>${matched.name}</strong><br/>
                <div style="margin-top: 4px; font-size: 13px; color: #eee;">
                  <span style="opacity: 0.7">🧠 AI-generated summary:</span><br/>
                  ${matched.summary || "No summary available"}
                </div>
              `;
            }
          }}
          onBackgroundClick={() => {
            tooltipNodeRef.current = null;
            const tooltip = tooltipElRef.current;
            if (tooltip) {
              tooltip.style.display = "none";
              tooltip.innerHTML = "";
            }
          }}
          onNodeClick={(node: GraphNode) => {
            navigate(`/nodeview?section=${node.id}`);
          }}
          nodeCanvasObject={(node, ctx, globalScale) => {
            const fontSize = 14 / globalScale;
            ctx.font = `${fontSize}px Sans-Serif`;

            ctx.beginPath();
            ctx.arc(node.x!, node.y!, 10, 0, 2 * Math.PI, false);
            ctx.fillStyle = node.color || "#69c";
            ctx.fill();

            ctx.fillStyle = "#111";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            if (node.x !== undefined && node.y !== undefined) {
              ctx.fillText(node.name, node.x, node.y + 12);
            }
          }}
          nodePointerAreaPaint={(node, color, ctx) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(node.x!, node.y!, 10, 0, 2 * Math.PI, false);
            ctx.fill();
          }}
          onRenderFramePost={(ctx) => {
            const { width } = ctx.canvas;
            ctx.font = "bold 28px Sans-Serif";
            ctx.fillStyle = "#888";
            ctx.textAlign = "center";
            ctx.fillText("Hypertext Reader Map", width / 2, 50);
          }}
        />

        {/* Tooltip: 用原生 DOM 直接控制显示 */}
        <div
          ref={tooltipElRef}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            display: "none",
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            color: "#fff",
            padding: "10px",
            borderRadius: "5px",
            fontSize: "13px",
            maxWidth: "300px",
            pointerEvents: "none",
            zIndex: 1000,
          }}
        />
      </div>
    </div>
  );
};

export default ContextView;