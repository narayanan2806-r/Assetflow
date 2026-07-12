import { useEffect, useState } from 'react';
import api from '../api/axios';

function DepartmentNode({ node }) {
  return (
    <li className="tree-node">
      <div className="tree-node-label">
        🏬 {node.name}
        {node.employees?.length > 0 && (
          <span className="tree-count"> ({node.employees.length} employees)</span>
        )}
      </div>
      {node.employees?.length > 0 && (
        <ul className="tree-employees">
          {node.employees.map((e) => (
            <li key={`emp-${e.id}`}>🧑 {e.name} — {e.designation}</li>
          ))}
        </ul>
      )}
      {node.children?.length > 0 && (
        <ul>
          {node.children.map((child) => (
            <DepartmentNode key={child.id} node={child} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function OrganizationNavigation() {
  const [tree, setTree] = useState([]);

  useEffect(() => {
    api.get('/organization/departments').then((res) => setTree(res.data));
  }, []);

  return (
    <div>
      <h2>Organization Navigation</h2>
      <p className="hint">Department hierarchy with employees.</p>
      <ul className="tree-root">
        {tree.map((node) => (
          <DepartmentNode key={node.id} node={node} />
        ))}
      </ul>
    </div>
  );
}
