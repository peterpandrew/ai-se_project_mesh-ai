import './App.css';
import { Route, Routes } from 'react-router-dom';
import AppLayout from '../AppLayout/AppLayout';
import ProtectedRoute from '../ProtectedRoute/ProtectedRoute';
import PublicRoute from '../PublicRoute/PublicRoute';
import Chat from '../../pages/Chat/Chat';
import Intro from '../../pages/Intro/Intro';
import KnowledgeBase from '../../pages/KnowledgeBase/KnowledgeBase';
import Login from '../../pages/Login/Login';
import Register from '../../pages/Register/Register';

function App() {
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<Intro />} />
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/knowledge" element={<KnowledgeBase />} />
            <Route path="/chat" element={<Chat />} />
          </Route>
        </Route>
      </Routes>
    </div>
  );
}

export default App;
