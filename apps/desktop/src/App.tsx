import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider } from 'styled-components';
import { store } from './store';
import { darkTheme } from './theme';
import GlobalStyles from './GlobalStyles';

import HomePage from './pages/HomePage';
import EditorPage from './pages/EditorPage';
import ProjectsPage from './pages/ProjectsPage';
import ExportPage from './pages/ExportPage';

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={darkTheme}>
        <GlobalStyles />
        <Router>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/editor" element={<EditorPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/export" element={<ExportPage />} />
          </Routes>
        </Router>
      </ThemeProvider>
    </Provider>
  );
}

export default App;