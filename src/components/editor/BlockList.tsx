import React from 'react';
import { ResumeBlock } from '../../types';
import EditableBlock from './EditableBlock';
import { useResume } from '../../hooks/useResume';

interface BlockListProps {
  blocks: ResumeBlock[];
}

const BlockList: React.FC<BlockListProps> = ({ blocks }) => {
  const { addBlockAfter } = useResume();

  const renderBlocks = (blockList: ResumeBlock[]) => {
    return blockList.map((block) => (
      <EditableBlock
        key={block.id}
        block={block}
        onInsertBefore={(type, newBlock) => {
          const index = blockList.findIndex((candidate) => candidate.id === block.id);
          addBlockAfter(blockList[index - 1]?.id || 'start', newBlock);
        }}
        onInsertAfter={(type, newBlock) => {
          addBlockAfter(block.id, newBlock);
        }}
      />
    ));
  };

  return (
    <>
      {blocks.length === 0 ? (
        <div style={{ padding: 24, textAlign: 'center', color: '#999' }}>
          <p style={{ fontSize: 13, marginBottom: 8 }}>No blocks yet</p>
        </div>
      ) : (
        renderBlocks(blocks)
      )}
    </>
  );
};

export default BlockList;
