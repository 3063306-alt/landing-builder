interface BlockType {
  type: string;
  label: string;
  icon: string;
}

interface BlockLibraryProps {
  blocks: BlockType[];
  onAdd: (type: string) => void;
}

export default function BlockLibrary({ blocks, onAdd }: BlockLibraryProps) {
  return (
    <div>
      {blocks.map((block) => (
        <div
          key={block.type}
          className="block-item"
          onClick={() => onAdd(block.type)}
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
        >
          <span style={{ fontSize: '1.25rem' }}>{block.icon}</span>
          <span>{block.label}</span>
        </div>
      ))}
    </div>
  );
}
