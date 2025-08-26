import { Routes, Route } from 'react-router-dom';
import Home from "./pages/Home";
import LinearView from './pages/LinearView';
import ContextView from './pages/ContextView';
import NodeView from "./pages/NodeView";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/linear" element={<LinearView />} />
      <Route path="/context" element={<ContextView />} />
      <Route path="/nodeview" element={<NodeView />} />
    </Routes>
  );
}

export default App;
