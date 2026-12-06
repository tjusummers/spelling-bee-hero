import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="setup">
      <h1>Buzz! Page not found <span aria-hidden="true">🐝</span></h1>
      <p><Link to="/">Back to the levels</Link></p>
    </div>
  );
}
