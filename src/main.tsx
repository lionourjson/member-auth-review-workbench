import React from 'react';
import { createRoot } from 'react-dom/client';
import 'tdesign-react/es/style/index.css';
import './style.css';
import Applications from './pages/MemberAuthApplications';

createRoot(document.getElementById('root')!).render(<React.StrictMode><Applications /></React.StrictMode>);
