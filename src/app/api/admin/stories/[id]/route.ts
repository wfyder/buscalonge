import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteStory, setStoryHidden } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await req.json().catch(() => null)) as { is_hidden?: unknown } | null;

    if (typeof body?.is_hidden !== "boolean") {
      return NextResponse.json(
        { error: "Campo is_hidden (boolean) é obrigatório." },
        { status: 400 }
      );
    }

    const updated = await setStoryHidden(id, body.is_hidden);
    if (!updated) {
      return NextResponse.json({ error: "História não encontrada." }, { status: 404 });
    }

    return NextResponse.json({ story: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao atualizar história.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const deleted = await deleteStory(id);
    if (!deleted) {
      return NextResponse.json({ error: "História não encontrada." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro ao apagar história.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
