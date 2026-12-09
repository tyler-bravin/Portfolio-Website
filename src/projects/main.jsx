import React from 'react';
import ReactDOM from 'react-dom/client';
import '../index.css';
import '../App.css';
import '../components/Readout.css';
import '../notes/NotesPage.css';
import CaseStudyPage from './CaseStudyPage';

// Each case-study HTML file names its project on <body data-project="...">.
const id = document.body.dataset.project;

ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
        <CaseStudyPage id={id} />
    </React.StrictMode>
);
