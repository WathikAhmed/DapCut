import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store';

import VideoPreview from '../components/VideoPreview';
import Timeline from '../components/Timeline';
import MediaLibrary from '../components/MediaLibrary';
import PropertiesPanel from '../components/PropertiesPanel';
import ToolBar from '../components/ToolBar';
import MenuBar from '../components/MenuBar';

const EditorPage: React.FC = () => {
  const dispatch = useDispatch();
  const { currentProject } = useSelector((state: RootState) => state.project);
  const { selectedClipId } = useSelector((state: RootState) => state.ui);

  const [isMediaLibraryOpen, setIsMediaLibraryOpen] = useState(true);
  const [isPropertiesPanelOpen, setIsPropertiesPanelOpen] = useState(true);

  return (
    <EditorContainer>
      <MenuBar />
      <ToolBar />
      
      <MainContent>
        {isMediaLibraryOpen && (
          <MediaLibrary onClose={() => setIsMediaLibraryOpen(false)} />
        )}
        
        <CenterPanel>
          <VideoPreview />
          <Timeline />
        </CenterPanel>
        
        {isPropertiesPanelOpen && selectedClipId && (
          <PropertiesPanel onClose={() => setIsPropertiesPanelOpen(false)} />
        )}
      </MainContent>
    </EditorContainer>
  );
};

const EditorContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: ${({ theme }) => theme.colors.background};
`;

const MainContent = styled.div`
  display: flex;
  flex: 1;
  overflow: hidden;
`;

const CenterPanel = styled.div`
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
`;

export default EditorPage;