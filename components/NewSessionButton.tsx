"use client";
import { useState } from "react";
import NewProjectModal from "./NewProjectModal";

export default function NewSessionButton() {
    const [modalOpen, setModalOpen] = useState(false);

    return (
        <>
            <button className="btn-primary" onClick={() => setModalOpen(true)}>
                + New Project
            </button>
            <NewProjectModal open={modalOpen} onClose={() => setModalOpen(false)} />
        </>
    );
}
