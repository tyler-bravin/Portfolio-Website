import React from 'react';
import ReactDOM from 'react-dom/client';
import '../index.css';
import '../App.css';
import NotesPage from './NotesPage';

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <NotesPage />
    </React.StrictMode>
);
