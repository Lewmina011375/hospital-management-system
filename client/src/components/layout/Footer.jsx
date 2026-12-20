import { APP_NAME } from '../../utils/constants';

export default function Footer() {
  return (
    <footer className="app-footer">
      <span>© {new Date().getFullYear()} {APP_NAME}. All rights reserved.</span>
      <span>Secure Clinical Operations Portal • v1.0.0</span>
    </footer>
  );
}
