import React from "react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import { DndContext, useDraggable, DragEndEvent } from "@dnd-kit/core";
import { Category } from "../../types";
import CategoryCard from "./CategoryCard";

interface Position {
  x: number;
  y: number;
}

function DraggableWrapper({ id, position, children }: { id: string; position: Position; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
  const style: React.CSSProperties = {
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
    left: position.x,
    top: position.y,
  };
  return (
    <div ref={setNodeRef} style={style} className="absolute" {...listeners} {...attributes}>
      {children}
    </div>
  );
}

interface Props {
  categories: Category[];
  emailCounts: Record<string, { total: number; unread: number }>;
  onMove: (id: string, pos: Position) => void;
  onOpenCategory: (cat: Category) => void;
}

export const CanvasView: React.FC<Props> = ({ categories, emailCounts, onMove, onOpenCategory }) => {
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, delta } = event;
    const id = String(active.id);
    const cat = categories.find(c => c.id === id);
    if (!cat) return;
    const next = { x: cat.position.x + delta.x, y: cat.position.y + delta.y };
    onMove(id, next);
  };

  return (
    <div className="relative w-full h-[calc(100vh-56px)] bg-[radial-gradient(circle_at_1px_1px,_#ececec_1px,_transparent_1px)] [background-size:20px_20px] overflow-hidden">
      <TransformWrapper minScale={0.1} maxScale={2} wheel={{ step: 0.1 }}>
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <div className="absolute z-10 right-4 top-4 flex gap-2">
              <button className="rounded-md border px-2 py-1 bg-white/80" onClick={() => zoomOut()}>-</button>
              <button className="rounded-md border px-2 py-1 bg-white/80" onClick={() => zoomIn()}>+</button>
              <button className="rounded-md border px-2 py-1 bg-white/80" onClick={() => resetTransform()}>Fit All</button>
            </div>
            <TransformComponent>
              <DndContext onDragEnd={handleDragEnd}>
                <div className="relative w-[3000px] h-[2000px]">
                  {categories.map((c) => (
                    <DraggableWrapper key={c.id} id={c.id} position={c.position}>
                      <CategoryCard
                        category={c}
                        count={emailCounts[c.id]?.total ?? 0}
                        unread={emailCounts[c.id]?.unread ?? 0}
                        onClick={onOpenCategory}
                      />
                    </DraggableWrapper>
                  ))}
                </div>
              </DndContext>
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
    </div>
  );
};

export default CanvasView;


