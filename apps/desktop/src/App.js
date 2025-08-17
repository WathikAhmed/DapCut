import React from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import EditorPage from './pages/EditorPage';

function App() {
  return (
    <Provider store={store}>
      <div style={{ 
        height: '100vh', 
        backgroundColor: '#1a1a1a', 
        color: '#ffffff',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}>
        <EditorPage />
      </div>
    </Provider>
  );
}

export default App;