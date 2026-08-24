import React from 'react';
import { ResumeBlock } from '../../types';
import EditableBlock from './EditableBlock';
import InsertControl from './InsertControl';
import { useResume } from '../../hooks/useResume';

interface BlockListProps {
  blocks: ResumeBlock[];
}

const BlockList: React.FC<BlockListProps> = ({ blocks }) => {
  const { addBlockAfter } = useResume();

  const renderBlocksWithInsert = (blockList: ResumeBlock[]) => {
    return blockList.map((block, index) => (
      <React.Fragment key={block.id}>
        <InsertControl
          afterId={index === 0 ? 'start' : blockList[index - 1].id}
          onInsert={({ block, afterId }) => {
            addBlockAfter(afterId, block);
          }}
        />
        <EditableBlock
          block={block}
          onInsertBefore={(type, newBlock) => {
            addBlockAfter(blockList[index - 1]?.id || 'start', newBlock);
          }}
          onInsertAfter={(type, newBlock) => {
            addBlockAfter(block.id, newBlock);
          }}
        />
      </React.Fragment>
    ));
  };

  return (
    <>
      {blocks.length === 0 ? (
        <div style={{ padding: 24, textAlign: 'center', color: '#999' }}>
          <p style={{ fontSize: 13, marginBottom: 8 }}>No blocks yet</p>
        </div>
      ) : (
        renderBlocksWithInsert(blocks)
      )}
    </>
  );
};

export default BlockList;
