"use client";

import { IconPlus } from "@tabler/icons-react";
import { useActionState } from "react";
import { createProjectAction } from "@/app/admin/actions";
import { Card } from "./ui";

export function CreateProject() {
  const [state, action, pending] = useActionState(createProjectAction, null);
  return (
    <Card title="Add a project" hint="The page address comes from the title and stays fixed.">
      <form action={action} className="flex flex-wrap items-center gap-2">
        <input name="title" required maxLength={80} aria-label="Project title" placeholder="Project title" className="a-input min-w-48 flex-1" />
        <button className="a-btn a-btn-primary" disabled={pending}><IconPlus size={16} aria-hidden="true" />Create draft</button>
      </form>
      {state && !state.ok && <p role="alert" className="a-error">{state.message}</p>}
    </Card>
  );
}
