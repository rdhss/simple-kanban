'use client';

import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useEffect, useState } from 'react';

// Komponen utama
export default function KanbanBoard() {
  const [dataKanban, setDataKanban] = useState({});

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  useEffect(() => {
    const getData = async () => {
      try {
        const res = await fetch("https://mocki.io/v1/282222c9-43cf-4d92-9ba0-0e0d1447f403");
        const json = await res.json();
        const data = json.data;

        const grouped = data.reduce((acc, item) => {
          const type = item.type || 'Other';
          if (!acc[type]) acc[type] = [];
          acc[type].push(item);
          return acc;
        }, {});

        setDataKanban(grouped);
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };

    getData();
  }, []);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;

    const [activeType, activeIndex] = active.id.split('__');
    const [overType, overIndex] = over.id.split('__');

    if (activeType === overType && active.id !== over.id) {
      const updatedItems = arrayMove(
        dataKanban[activeType],
        parseInt(activeIndex),
        parseInt(overIndex)
      );

      setDataKanban((prev) => ({
        ...prev,
        [activeType]: updatedItems,
      }));
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <div className="flex gap-4 overflow-auto px-4 py-6">
        {Object.entries(dataKanban).map(([type, items]) => (
          <div key={type} className="bg-gray-100 p-4 rounded shadow">
            <h2 className="text-lg font-bold mb-4 bg-red-500">{type}</h2>

            <SortableContext
              items={items.map((_, index) => `${type}__${index}`)}
              strategy={verticalListSortingStrategy}
            >
              {items.map((item, index) => (
                <SortableCard
                  key={`${type}__${index}`}
                  id={`${type}__${index}`}
                  item={item}
                />
              ))}
            </SortableContext>
          </div>
        ))}
      </div>
    </DndContext>
  );
}

// Komponen kartu task
function SortableCard({ id, item }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="bg-white p-4 rounded shadow mb-3 cursor-move"
    >
      <p className="font-semibold">{item.title}</p>
      <p className="text-sm text-gray-600">Status: {item.status}</p>
      <p className="text-sm text-gray-600">Priority: {item.priority}</p>
      <p className="text-sm text-gray-600">SP: {item['Actual SP']} / {item['Estimated SP']}</p>
      <div className="text-xs text-red-500 mt-1 flex flex-wrap gap-1">
        {(item.developer || '').split(', ').map((dev, i) => (
          <span key={i} className="bg-red-700 text-white px-2 py-1 rounded-full">
            {dev}
          </span>
        ))}
      </div>
    </div>
  );
}
