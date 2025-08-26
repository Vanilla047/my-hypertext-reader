import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import data from "../data/paper.json";

const NodeView: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = new URLSearchParams(location.search);
  const sectionId = params.get("section");

  const section = data.sections.find((s) => s.id === sectionId);

  if (!section) {
    return (
      <div style={{ padding: "40px" }}>
        <h2>Section Not Found</h2>
        <p>We couldn’t find the section with id <code>{sectionId}</code>.</p>
        <button onClick={() => navigate(-1)} style={{ marginTop: "20px" }}>🔙 Go Back</button>
      </div>
    );
  }

  return (
    <div style={{ padding: "60px max(10vw, 80px)", lineHeight: 1.8 }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: "24px" }}>🔙 Back to Graph</button>
      <h1 style={{ fontSize: "2em", marginBottom: "16px" }}>{section.title}</h1>
      {section.summary && (
        <blockquote style={{ fontStyle: "italic", color: "#666", marginBottom: "24px" }}>
          {section.summary}
        </blockquote>
      )}
      <p style={{ fontSize: "1.1em", whiteSpace: "pre-wrap" }}>{section.content}</p>

      {section.keywords && section.keywords.length > 0 && (
        <div style={{ marginTop: "32px" }}>
          <h4>Keywords:</h4>
          <ul style={{ paddingLeft: "20px" }}>
            {section.keywords.map((kw, idx) => (
              <li key={idx}>{kw}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default NodeView;