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

export default function KanbanBoard() {
    const [dataKanban, setDataKanban] = useState({});
    const [searchTerm, setSearchTerm] = useState('');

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

    const headerColors = {
        "Feature Enhancements": "bg-blue-600",
        "Bug": "bg-red-600",
        "Other": "bg-gray-600", // fallback kalau kamu mau pakai nanti
    };

    return (
        <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
        >
            <div className="p-4">
                <input
                    type="text"
                    placeholder="Search by title..."
                    className="mb-6 w-full p-2 border border-gray-300 rounded"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <div className="flex gap-4 overflow-auto">
                    {Object.entries(dataKanban).map(([type, items]) => {
                        const filteredItems = items.filter((item) =>
                            item.title.toLowerCase().includes(searchTerm.toLowerCase())
                        );

                        return (
                            <div key={type} className='block gap-0'>
                                <h2 className={`${headerColors[type] || 'bg-slate-600'} text-lg font-bold text-white  p-4 rounded-t-lg`}>{type}</h2>
                                <div
                                    key={type}
                                    className="min-w-[300px] bg-gray-100 p-4 rounded shadow"
                                >

                                    <SortableContext
                                        items={filteredItems.map((_, index) => `${type}__${index}`)}
                                        strategy={verticalListSortingStrategy}
                                    >
                                        {filteredItems.map((item, index) => (
                                            <SortableCard
                                                key={`${type}__${index}`}
                                                id={`${type}__${index}`}
                                                item={item}
                                            />
                                        ))}
                                    </SortableContext>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </DndContext>
    );
}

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
            <p className="font-semibold mb-2">{item.title}</p>
            <p className="bg-gray-200 p-1 w-fit font-bold  inline border-l-4 border-l-red-600 text-sm">
                {item.status}
            </p>
            <div className="flex -space-x-2 mt-2">
                {(item.developer || '')
                    .split(', ')
                    .map((dev, i) => (
                        <div
                            key={i}
                            title={dev}
                            className="w-[35px] h-[35px] bg-red-700 rounded-full border-2 border-white flex items-center justify-center text-white text-xs"
                        >
                            {dev[0]}
                        </div>
                    ))}
            </div>
        </div>
    );
}
