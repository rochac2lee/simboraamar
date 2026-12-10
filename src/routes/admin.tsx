import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  Calendar,
  ChevronLeft,
  Eye,
  Heart,
  Image,
  LayoutDashboard,
  MessageSquare,
  Palette,
  Shirt,
  UserCheck,
  Truck,
  Users,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { AdminBottomNav } from "@/components/admin-bottom-nav";
import { AdminConvidadosPanel } from "@/components/admin-convidados";
import { AdminSeatingPlanner } from "@/components/admin-seating-planner";
import { AdminSuppliersPanel } from "@/components/admin-suppliers-panel";
import { EMPTY_SEATING_PLAN } from "@/lib/seating";
import { AdminLogoutButton } from "@/components/admin-logout-button";
import { AdminConfirmDeleteProvider } from "@/components/admin-confirm-delete";
import { AdminMediaField } from "@/components/admin-media-field";
import {
  AdminField,
  AdminListSection,
  AdminRowActions,
  AdminTextarea,
  moveListItem,
} from "@/components/admin-list-editor";
import { AdminItemFormModal, useAdminCrudModal } from "@/components/admin-item-form-modal";
import { AdminFeedbackProvider, useAdminFeedback } from "@/components/admin-feedback-modal";
import {
  AdminCard,
  AdminCompanionStepper,
  AdminDressTipCard,
  AdminEmptyState,
  AdminFaqCard,
  AdminHeroPreview,
  AdminMediaItemCard,
  AdminMessageCard,
  AdminPageVisibilityPanel,
  AdminEditorSurface,
  AdminPersonCard,
  AdminSectionIntro,
  AdminSaveBar,
  AdminScheduleItem,
  AdminScheduleTimeline,
  AdminShortcuts,
  AdminStatCard,
  AdminStoryChapter,
  AdminTabPanel,
  AdminTabs,
  adminSectionIcons,
  computeIncompleteSections,
} from "@/components/admin-ui";
import { defaultImages } from "@/lib/default-images";
import {
  buildWeddingDateIso,
  formatWeddingDateLabel,
  weddingDateFromIso,
  weddingTimeFromIso,
} from "@/lib/wedding-date";
import { DEFAULT_IMAGE_POSITION } from "@/lib/image-position";
import { Button } from "@/components/button";
import { PageLoading } from "@/components/page-loading";
import { PageHero, SiteShell } from "@/components/site-shell";
import {
  adminLogin,
  adminLogout,
  fetchAdminContent,
  fetchAdminSession,
  moderateAdminMessage,
  saveAdminDressCode,
  saveAdminFaq,
  saveAdminGallery,
  saveAdminPeople,
  saveAdminSchedule,
  saveAdminSettings,
  saveAdminStory,
  uploadFileDirect,
} from "@/lib/wedding-api";
import {
  ADMIN_SECTIONS,
  adminPathFromLabel,
  adminSectionDescriptionFromLabel,
  adminSectionLabelFromSlug,
  adminSlugFromPath,
} from "@/lib/admin-sections";
import type { PageVisibility } from "@/lib/page-visibility";
import type { PublicCopy } from "@/lib/public-copy";
import type { AdminMessage, DressCodeColor, WeddingContent } from "@/lib/wedding-types";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel do casamento" },
      { name: "description", content: "Editor do site de casamento." },
      { property: "og:title", content: "Painel do casamento" },
      { property: "og:description", content: "Editor do conteúdo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: Admin,
});

const sectionIcons: Record<string, typeof LayoutDashboard> = {
  "Visão geral": LayoutDashboard,
  "Identidade e capa": Palette,
  Evento: Calendar,
  "História e galeria": Image,
  Pessoas: Users,
  Traje: Shirt,
  Convidados: UserCheck,
  Fornecedores: Truck,
  "Mural e FAQ": MessageSquare,
};

type Draft = {
  couple: string;
  dateIso: string;
  locationLabel: string;
  metaDescription: string;
  welcome: string;
  ceremonyName: string;
  ceremonyTime: string;
  ceremonyAddress: string;
  receptionName: string;
  receptionTime: string;
  receptionAddress: string;
  dressCode: string;
  dressCodeDescription: string;
  dressCodeWomen: string;
  dressCodeMen: string;
  published: boolean;
  pageVisibility: PageVisibility;
  rsvpMaxCompanions: number;
  rsvpSuccessMessage: string;
};

function settingsImageUrl(url: string | null | undefined) {
  const trimmed = url?.trim();
  return trimmed ? trimmed : null;
}

function serializeAdminState(draft: Draft, content: WeddingContent) {
  return JSON.stringify({ draft, content });
}

function tempId() {
  return -Date.now() - Math.floor(Math.random() * 1000);
}

const EMPTY_SCHEDULE_FORM = { time: "", title: "", description: "" };
const EMPTY_PERSON_FORM = { name: "", role: "", description: "", photoUrl: null as string | null, photoObjectPosition: null as string | null };
const EMPTY_DRESS_TIP_FORM = { text: "" };
const EMPTY_DRESS_IMAGE_FORM = { url: "", objectPosition: DEFAULT_IMAGE_POSITION };
const EMPTY_CHAPTER_FORM = { year: "", title: "", description: "" };
const EMPTY_GALLERY_FORM = { url: "", caption: "", objectPosition: DEFAULT_IMAGE_POSITION };
const EMPTY_FAQ_FORM = { question: "", answer: "" };

function DressCodeColorEditor({
  label,
  colors,
  onChange,
}: {
  label: string;
  colors: DressCodeColor[];
  onChange: (colors: DressCodeColor[]) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">{label}</p>
        <button
          type="button"
          onClick={() => onChange([...colors, { name: "", hex: "#D4C4A8" }])}
          className="text-xs font-semibold text-primary"
        >
          Adicionar cor
        </button>
      </div>
      {colors.length === 0 ? (
        <p className="text-xs text-muted-foreground">Nenhuma cor cadastrada. As bolinhas não aparecerão no site.</p>
      ) : (
        <div className="space-y-3">
          {colors.map((color, index) => (
            <div key={`${index}-${color.hex}`} className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-admin-surface p-3">
              <label className="grid gap-1.5">
                <span className="text-xs text-muted-foreground">Nome</span>
                <input
                  value={color.name}
                  onChange={(event) => onChange(colors.map((item, itemIndex) => (
                    itemIndex === index ? { ...item, name: event.target.value } : item
                  )))}
                  className="h-10 min-w-[8rem] flex-1 border border-input bg-background px-3 text-sm outline-none focus:border-primary"
                  placeholder="Rosa claro"
                />
              </label>
              <label className="grid gap-1.5">
                <span className="text-xs text-muted-foreground">Hex</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={color.hex}
                    onChange={(event) => onChange(colors.map((item, itemIndex) => (
                      itemIndex === index ? { ...item, hex: event.target.value } : item
                    )))}
                    className="h-10 w-12 cursor-pointer border border-input bg-background p-1"
                  />
                  <input
                    value={color.hex}
                    onChange={(event) => onChange(colors.map((item, itemIndex) => (
                      itemIndex === index ? { ...item, hex: event.target.value } : item
                    )))}
                    className="h-10 w-28 border border-input bg-background px-3 text-sm outline-none focus:border-primary"
                    placeholder="#F2B8C6"
                  />
                </div>
              </label>
              <button
                type="button"
                onClick={() => onChange(colors.filter((_, itemIndex) => itemIndex !== index))}
                className="ml-auto text-xs font-semibold text-destructive"
              >
                Remover
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Admin() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const active = adminSectionLabelFromSlug(adminSlugFromPath(pathname));
  const session = useQuery({ queryKey: ["admin-session"], queryFn: fetchAdminSession });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const baselineRef = useRef("");
  const hydratedRef = useRef(false);

  const adminData = useQuery({
    queryKey: ["admin-content"],
    queryFn: fetchAdminContent,
    enabled: session.data?.authenticated === true,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (!session.data?.authenticated) {
      hydratedRef.current = false;
      baselineRef.current = "";
    }
  }, [session.data?.authenticated]);

  useEffect(() => {
    if (!adminData.data?.content) return;
    const settings = adminData.data.content.settings;
    const nextDraft = {
      couple: settings.couple,
      dateIso: settings.dateIso,
      locationLabel: settings.locationLabel,
      metaDescription: settings.metaDescription,
      welcome: settings.welcome,
      ceremonyName: settings.ceremony.name,
      ceremonyTime: settings.ceremony.time,
      ceremonyAddress: settings.ceremony.address,
      receptionName: settings.reception.name,
      receptionTime: settings.reception.time,
      receptionAddress: settings.reception.address,
      dressCode: settings.dressCodeTitle,
      dressCodeDescription: settings.dressCodeDescription,
      dressCodeWomen: settings.dressCodeWomen,
      dressCodeMen: settings.dressCodeMen,
      published: settings.published,
      pageVisibility: settings.pageVisibility,
      rsvpMaxCompanions: settings.rsvpMaxCompanions,
      rsvpSuccessMessage: settings.rsvpSuccessMessage,
    };
    const serverContent = adminData.data.content;

    setDraft((currentDraft) => {
      if (!hydratedRef.current) {
        hydratedRef.current = true;
        baselineRef.current = serializeAdminState(nextDraft, serverContent);
        return nextDraft;
      }

      const cached = queryClient.getQueryData<{ content: WeddingContent }>(["admin-content"]);
      const currentContent = cached?.content ?? serverContent;
      if (!currentDraft) {
        baselineRef.current = serializeAdminState(nextDraft, serverContent);
        return nextDraft;
      }

      const dirty = serializeAdminState(currentDraft, currentContent) !== baselineRef.current;
      if (!dirty) {
        baselineRef.current = serializeAdminState(nextDraft, serverContent);
        return nextDraft;
      }

      return currentDraft;
    });
  }, [adminData.dataUpdatedAt, queryClient]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    try {
      await adminLogin(email, password);
      await queryClient.invalidateQueries({ queryKey: ["admin-session"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-content"] });
    } catch {
      setLoginError("Senha incorreta.");
    }
  }

  async function handleLogout() {
    await adminLogout();
    await queryClient.invalidateQueries({ queryKey: ["admin-session"] });
  }

  if (session.isLoading) {
    return <PageLoading label="Verificando sessão" variant="admin" />;
  }

  if (!session.data?.authenticated) {
    return (
      <SiteShell>
        <PageHero
          eyebrow="Administração"
          title="Painel do casamento"
          copy="Entre com seu e-mail e a senha administrativa para editar o conteúdo."
        />
        <main className="mx-auto w-full max-w-md px-5 py-12 sm:py-16">
          <form onSubmit={handleLogin} className="border border-border bg-background p-6 sm:p-10">
            <label className="block text-sm font-medium" htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 h-12 w-full min-w-0 border border-input bg-background px-4 text-base outline-none focus:border-primary"
            />
            <label className="mt-6 block text-sm font-medium" htmlFor="password">Senha</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 h-12 w-full min-w-0 border border-input bg-background px-4 text-base outline-none focus:border-primary"
            />
            {loginError && <p className="mt-2 text-sm text-destructive">{loginError}</p>}
            <Button type="submit" className="mt-8 w-full">Entrar</Button>
            <Link to="/" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary">
              <ChevronLeft size={16} aria-hidden="true" />
              Voltar ao site
            </Link>
          </form>
        </main>
      </SiteShell>
    );
  }

  if (adminData.isLoading || !draft || !adminData.data) {
    return <PageLoading label="Carregando painel" variant="admin" />;
  }

  return (
    <AdminFeedbackProvider>
      <AuthenticatedAdmin
        active={active}
        navigate={navigate}
        queryClient={queryClient}
        draft={draft}
        setDraft={setDraft}
        adminData={adminData.data}
        saving={saving}
        setSaving={setSaving}
        baselineRef={baselineRef}
        onLogout={handleLogout}
      />
    </AdminFeedbackProvider>
  );
}

function AuthenticatedAdmin({
  active,
  navigate,
  queryClient,
  draft,
  setDraft,
  adminData,
  saving,
  setSaving,
  baselineRef,
  onLogout,
}: {
  active: string;
  navigate: ReturnType<typeof useNavigate>;
  queryClient: ReturnType<typeof useQueryClient>;
  draft: Draft;
  setDraft: React.Dispatch<React.SetStateAction<Draft | null>>;
  adminData: NonNullable<ReturnType<typeof useQuery<typeof fetchAdminContent>>["data"]>;
  saving: boolean;
  setSaving: React.Dispatch<React.SetStateAction<boolean>>;
  baselineRef: React.MutableRefObject<string>;
  onLogout: () => Promise<void>;
}) {
  const { showSuccess, showError } = useAdminFeedback();
  const {
    content,
    stats,
    messages,
    rsvpResponses = [],
    seatingPlan = EMPTY_SEATING_PLAN,
    suppliers = [],
  } = adminData;
  const convidadosTab = useRouterState({
    select: (state) => {
      const search = state.location.search as { tab?: string };
      if (search.tab === "configuracoes") return "configuracoes" as const;
      if (search.tab === "mapa") return "mapa" as const;
      return "lista" as const;
    },
  });
  const isDirty = serializeAdminState(draft, content) !== baselineRef.current;
  const showSaveBar = active !== "Visão geral"
    && active !== "Fornecedores"
    && (active !== "Convidados" || convidadosTab === "configuracoes")
    && (isDirty || saving);

  function navigateToSection(section: string, tab?: string) {
    const path = adminPathFromLabel(section);
    if (tab) {
      navigate({ to: path, search: { tab } });
      return;
    }
    navigate({ to: path });
  }

  function setConvidadosTab(tab: "lista" | "configuracoes" | "mapa") {
    navigate({
      to: "/admin/convidados",
      search: tab === "lista" ? {} : { tab },
    });
  }

  function patchContent(patch: (current: WeddingContent) => WeddingContent) {
    queryClient.setQueryData(["admin-content"], (old) => {
      if (!old) return old;
      return { ...old, content: patch(old.content) };
    });
  }

  async function saveCurrentSection() {
    if (!draft || saving) return;
    setSaving(true);
    try {
      const cachedAdmin = queryClient.getQueryData<{ content: WeddingContent }>(["admin-content"]);
      const currentContent = cachedAdmin?.content ?? content;
      let savedContent: WeddingContent | undefined;
      if (active === "Identidade e capa") {
        const result = await saveAdminSettings({
          couple: draft.couple,
          dateIso: draft.dateIso,
          dateLabel: formatWeddingDateLabel(draft.dateIso),
          locationLabel: draft.locationLabel,
          metaDescription: draft.metaDescription,
          publicCopy: currentContent.settings.publicCopy,
          welcome: draft.welcome,
          published: draft.published,
          pageVisibility: draft.pageVisibility,
          heroImageUrl: settingsImageUrl(currentContent.settings.heroImageUrl),
          storyImageUrl: settingsImageUrl(currentContent.settings.storyImageUrl),
          heroObjectPosition: currentContent.settings.heroObjectPosition,
          storyObjectPosition: currentContent.settings.storyObjectPosition,
        });
        savedContent = result.content;
      }
      if (active === "Evento") {
        const result = await saveAdminSettings({
          ceremony: { name: draft.ceremonyName, time: draft.ceremonyTime, address: draft.ceremonyAddress, lat: currentContent.settings.ceremony.lat, lng: currentContent.settings.ceremony.lng },
          reception: { name: draft.receptionName, time: draft.receptionTime, address: draft.receptionAddress, lat: currentContent.settings.reception.lat, lng: currentContent.settings.reception.lng },
          chapelImageUrl: settingsImageUrl(currentContent.settings.chapelImageUrl),
          receptionImageUrl: settingsImageUrl(currentContent.settings.receptionImageUrl),
          chapelObjectPosition: currentContent.settings.chapelObjectPosition,
          receptionObjectPosition: currentContent.settings.receptionObjectPosition,
        });
        savedContent = result.content;
        await saveAdminSchedule(currentContent.schedule.map((item) => ({
          time: item.time,
          title: item.title,
          description: item.description,
        })));
      }
      if (active === "História e galeria") {
        await saveAdminStory(currentContent.storyChapters.map((item) => ({ year: item.year, title: item.title, description: item.description })));
        await saveAdminGallery(
          currentContent.galleryImages
            .filter((item) => item.url)
            .map((item) => ({ url: item.url, caption: item.caption, objectPosition: item.objectPosition })),
        );
      }
      if (active === "Convidados" && convidadosTab === "configuracoes") {
        const result = await saveAdminSettings({
          rsvpMaxCompanions: draft.rsvpMaxCompanions,
          rsvpSuccessMessage: draft.rsvpSuccessMessage,
        });
        savedContent = result.content;
      }
      if (active === "Pessoas") {
        await saveAdminPeople(currentContent.people.map((item) => ({
          id: item.id,
          name: item.name,
          role: item.role,
          description: item.description,
          photoUrl: item.photoUrl,
          photoObjectPosition: item.photoObjectPosition,
        })));
      }
      if (active === "Traje") {
        await saveAdminDressCode({
          title: draft.dressCode,
          description: draft.dressCodeDescription,
          dressCodeWomen: draft.dressCodeWomen,
          dressCodeMen: draft.dressCodeMen,
          dressCodeWomenColors: currentContent.settings.dressCodeWomenColors,
          dressCodeMenColors: currentContent.settings.dressCodeMenColors,
          palette: currentContent.settings.palette,
          tips: currentContent.dressCodeTips.map((item) => ({ text: item.text })),
          images: currentContent.dressCodeImages
            .filter((item) => item.url)
            .map((item) => ({ url: item.url, objectPosition: item.objectPosition })),
        });
      }
      if (active === "Mural e FAQ") {
        await saveAdminFaq(currentContent.faq.map((item) => ({ question: item.question, answer: item.answer })));
      }
      const syncedContent = savedContent ?? currentContent;
      if (savedContent) {
        queryClient.setQueryData(["admin-content"], (old) => (
          old ? { ...old, content: savedContent } : old
        ));
      }
      baselineRef.current = serializeAdminState(draft, syncedContent);
      await queryClient.invalidateQueries({ queryKey: ["admin-content"] });
      await queryClient.invalidateQueries({ queryKey: ["wedding-content"] });
      showSuccess({ message: "As alterações foram salvas no banco de dados." });
    } catch (err) {
      showError({
        message: err instanceof Error ? err.message : "Não foi possível salvar. Tente novamente.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminConfirmDeleteProvider>
    <div className="min-h-screen overflow-x-hidden bg-admin">
      <aside className="fixed inset-y-0 left-0 z-[60] hidden w-64 border-r border-white/10 bg-admin-sidebar p-4 text-admin-foreground lg:block">
        <div className="border-b border-white/10 pb-5">
          <p className="font-couple text-xl sm:text-2xl">{draft.couple}</p>
          <p className="mt-1 text-[10px] uppercase text-admin-muted">Painel administrativo</p>
        </div>
        <nav className="mt-5 space-y-1">
          {ADMIN_SECTIONS.map(({ slug, label }) => {
            const Icon = sectionIcons[label];
            const to = slug ? `/admin/${slug}` : "/admin";
            return (
              <Link
                key={label}
                to={to}
                className={`flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm ${active === label ? "bg-admin-active text-admin-active-foreground" : "text-admin-muted hover:bg-admin-hover"}`}
              >
                <Icon size={17} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-5 left-5 right-5 space-y-3">
          <AdminLogoutButton onLogout={onLogout} className="flex items-center gap-2 text-xs text-admin-muted" />
          <Link to="/" className="flex items-center gap-2 text-xs text-admin-muted"><ChevronLeft size={15} /> Voltar ao site</Link>
        </div>
      </aside>
      <div className="min-w-0 overflow-x-hidden lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/95 shadow-sm backdrop-blur">
          <div className="flex h-14 items-center gap-3 px-4 sm:gap-4 sm:px-7">
            <div className="min-w-0 flex-1">
              <p className="truncate font-couple text-lg sm:text-xl">{draft.couple}</p>
              <p className="truncate text-xs text-muted-foreground">Painel administrativo</p>
            </div>
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 min-h-10 shrink-0 items-center gap-2 rounded-full border border-primary/25 bg-background px-3.5 text-sm font-semibold text-primary transition hover:bg-secondary sm:px-4"
            >
              <Eye size={16} aria-hidden="true" />
              <span className="hidden sm:inline">Visualizar</span>
            </Link>
          </div>
        </header>
        <main
          className={`mx-auto min-w-0 max-w-6xl overflow-x-hidden px-4 pt-4 sm:px-7 md:pb-10 ${
            active === "Visão geral"
              ? "pb-[calc(6.5rem+env(safe-area-inset-bottom))]"
              : isDirty || saving
                ? "pb-[calc(11.5rem+env(safe-area-inset-bottom))]"
                : "pb-[calc(6.5rem+env(safe-area-inset-bottom))]"
          } md:pb-10`}
        >
          {active === "Visão geral" ? (
            <Dashboard
              draft={draft}
              content={content}
              stats={stats}
              messages={messages}
              onNavigate={navigateToSection}
              onModerate={async (id, status) => {
                await moderateAdminMessage(id, status);
                await queryClient.invalidateQueries({ queryKey: ["admin-content"] });
                await queryClient.invalidateQueries({ queryKey: ["wedding-content"] });
              }}
            />
          ) : active === "Fornecedores" ? (
            <AdminSuppliersPanel
              sectionTitle={active}
              sectionDescription={adminSectionDescriptionFromLabel(active)}
              initialSuppliers={suppliers}
              onSuppliersChange={(list) => {
                queryClient.setQueryData(["admin-content"], (old) => {
                  if (!old || typeof old !== "object") return old;
                  return { ...old, suppliers: list };
                });
              }}
            />
          ) : active === "Convidados" ? (
            <>
              <AdminSectionIntro
                title={active}
                description={adminSectionDescriptionFromLabel(active)}
                className="mb-4"
              />
              <div className="min-w-0 overflow-hidden rounded-xl border border-admin-border/70 bg-admin-surface p-4 shadow-sm sm:p-7">
                <AdminTabs
                  tabs={[
                    { id: "lista", label: "Lista" },
                    { id: "mapa", label: "Mapa de mesas" },
                    { id: "configuracoes", label: "Configurações" },
                  ]}
                  value={convidadosTab}
                  onChange={(tab) => setConvidadosTab(tab as "lista" | "configuracoes" | "mapa")}
                />
                <AdminTabPanel hidden={convidadosTab !== "lista"}>
                  <AdminConvidadosPanel responses={rsvpResponses} />
                </AdminTabPanel>
                <AdminTabPanel hidden={convidadosTab !== "mapa"}>
                  <AdminSeatingPlanner
                    responses={rsvpResponses}
                    initialPlan={seatingPlan}
                    coupleLabel={content.settings.couple}
                    onPlanChange={(plan) => {
                      queryClient.setQueryData(["admin-content"], (old) => {
                        if (!old || typeof old !== "object") return old;
                        return { ...old, seatingPlan: plan };
                      });
                    }}
                  />
                </AdminTabPanel>
                <AdminTabPanel hidden={convidadosTab !== "configuracoes"}>
                  <AdminConvidadosSettings
                    rsvpMaxCompanions={draft.rsvpMaxCompanions}
                    rsvpSuccessMessage={draft.rsvpSuccessMessage}
                    onMaxCompanionsChange={(value) => setDraft((current) => current ? { ...current, rsvpMaxCompanions: value } : current)}
                    onSuccessMessageChange={(value) => setDraft((current) => current ? { ...current, rsvpSuccessMessage: value } : current)}
                  />
                </AdminTabPanel>
              </div>
            </>
          ) : (
            <>
              <AdminSectionIntro
                title={active}
                description={adminSectionDescriptionFromLabel(active)}
                className="mb-4"
              />
              <div className="min-w-0 overflow-hidden rounded-xl border border-admin-border/70 bg-admin-surface p-4 shadow-sm sm:p-7">
                <Editor
                  active={active}
                  draft={draft}
                  setDraft={setDraft}
                  content={content}
                  messages={messages}
                  onContentPatch={patchContent}
                  onModerate={async (id, status) => {
                    await moderateAdminMessage(id, status);
                    await queryClient.invalidateQueries({ queryKey: ["admin-content"] });
                    await queryClient.invalidateQueries({ queryKey: ["wedding-content"] });
                  }}
                />
              </div>
            </>
          )}
        </main>
        {showSaveBar ? (
          <AdminSaveBar dirty={isDirty} saving={saving} onSave={saveCurrentSection} />
        ) : null}
        <AdminBottomNav onLogout={onLogout} />
        <Outlet />
      </div>
    </div>
    </AdminConfirmDeleteProvider>
  );
}

function Dashboard({
  draft,
  content,
  stats,
  messages,
  onNavigate,
  onModerate,
}: {
  draft: Draft;
  content: WeddingContent;
  stats: { rsvpTotal: number; rsvpConfirmed: number; messagesTotal: number; messagesPending: number; contentFilledPercent: number };
  messages: AdminMessage[];
  onNavigate: (section: string, tab?: string) => void;
  onModerate: (id: number, status: "approved" | "rejected") => Promise<void>;
}) {
  const pending = messages.filter((message) => message.status === "pending");
  const shortcuts = computeIncompleteSections(content, draft);
  const heroUrl = content.settings.heroImageUrl ?? defaultImages.hero;

  return (
    <div className="space-y-6">
      <AdminSectionIntro
        title="Visão geral"
        description="Acompanhe confirmações, revise recados e veja o que falta publicar."
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        <AdminStatCard label="Confirmações" value={stats.rsvpTotal} hint={`${stats.rsvpConfirmed} confirmadas`} icon={<Heart size={18} />} />
        <AdminStatCard label="Recados" value={stats.messagesTotal} hint={`${stats.messagesPending} aguardando revisão`} icon={<MessageSquare size={18} />} />
        <AdminStatCard label="Conteúdo" value={`${stats.contentFilledPercent}%`} hint="Preenchimento geral" icon={<BarChart3 size={18} />} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
        <AdminCard title="Prévia da capa" description="Como os convidados veem a página inicial." icon={adminSectionIcons.gallery}>
          <AdminHeroPreview
            couple={draft.couple}
            dateLabel={formatWeddingDateLabel(draft.dateIso)}
            welcome={draft.welcome}
            heroUrl={heroUrl}
            heroObjectPosition={content.settings.heroObjectPosition}
          />
          <button
            type="button"
            onClick={() => onNavigate("Identidade e capa")}
            className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary"
          >
            Editar identidade e capa
          </button>
        </AdminCard>

        <div className="space-y-6">
          <AdminShortcuts items={shortcuts} onNavigate={onNavigate} />
          <AdminCard title="Recados pendentes" description={`${pending.length} aguardando moderação`} icon={adminSectionIcons.messages}>
            {pending.length === 0 ? (
              <AdminEmptyState
                icon={<MessageSquare size={20} />}
                title="Nenhum recado pendente"
                description="Novos recados dos convidados aparecerão aqui para aprovação."
                actionLabel="Ver FAQ e mural"
                onAction={() => onNavigate("Mural e FAQ")}
              />
            ) : (
              <div className="space-y-3">
                {pending.slice(0, 4).map((message) => (
                  <AdminMessageCard
                    key={message.id}
                    author={message.author}
                    text={message.text}
                    onApprove={() => onModerate(message.id, "approved")}
                    onReject={() => onModerate(message.id, "rejected")}
                  />
                ))}
                {pending.length > 4 ? (
                  <button type="button" onClick={() => onNavigate("Mural e FAQ")} className="text-sm font-semibold text-primary">
                    Ver todos ({pending.length})
                  </button>
                ) : null}
              </div>
            )}
          </AdminCard>
        </div>
      </div>
    </div>
  );
}

function Editor({
  active,
  draft,
  setDraft,
  content,
  messages,
  onContentPatch,
  onModerate,
}: {
  active: string;
  draft: Draft;
  setDraft: React.Dispatch<React.SetStateAction<Draft | null>>;
  content: WeddingContent;
  messages: AdminMessage[];
  onContentPatch: (patch: (current: WeddingContent) => WeddingContent) => void;
  onModerate: (id: number, status: "approved" | "rejected") => Promise<void>;
}) {
  const { showSuccess, showError } = useAdminFeedback();
  const [panelTab, setPanelTab] = useState("");
  const scheduleModal = useAdminCrudModal(EMPTY_SCHEDULE_FORM);
  const peopleModal = useAdminCrudModal(EMPTY_PERSON_FORM);
  const dressTipModal = useAdminCrudModal(EMPTY_DRESS_TIP_FORM);
  const dressImageModal = useAdminCrudModal(EMPTY_DRESS_IMAGE_FORM);
  const chapterModal = useAdminCrudModal(EMPTY_CHAPTER_FORM);
  const galleryModal = useAdminCrudModal(EMPTY_GALLERY_FORM);
  const faqModal = useAdminCrudModal(EMPTY_FAQ_FORM);

  useEffect(() => {
    if (active === "Evento") setPanelTab("ceremony");
    else if (active === "Identidade e capa") setPanelTab("texts");
    else if (active === "História e galeria") setPanelTab("story");
    else setPanelTab("");
  }, [active]);

  function patchPublicCopySection<K extends keyof PublicCopy>(
    section: K,
    key: keyof PublicCopy[K],
    value: string,
  ) {
    onContentPatch((current) => ({
      ...current,
      settings: {
        ...current.settings,
        publicCopy: {
          ...current.settings.publicCopy,
          [section]: {
            ...current.settings.publicCopy[section],
            [key]: value,
          },
        },
      },
    }));
  }

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((current) => current ? { ...current, [key]: value } : current);
  const updateSettings = (settings: Partial<WeddingContent["settings"]>) => {
    onContentPatch((current) => ({ ...current, settings: { ...current.settings, ...settings } }));
  };

  function updateWeddingDateTime(nextDate: string, nextTime: string) {
    const nextIso = buildWeddingDateIso(nextDate, nextTime);
    setDraft((current) => current ? { ...current, dateIso: nextIso } : current);
  }

  const derivedDateLabel = formatWeddingDateLabel(draft.dateIso);

  async function uploadMediaFile(file: File) {
    const uploaded = await uploadFileDirect(file);
    return uploaded.publicUrl;
  }

  async function uploadSettingsImage(
    file: File,
    field: "heroImageUrl" | "storyImageUrl" | "chapelImageUrl" | "receptionImageUrl",
  ) {
    try {
      const url = await uploadMediaFile(file);
      if (!url?.trim()) {
        throw new Error("Upload concluído sem URL pública. Tente novamente.");
      }
      updateSettings({ [field]: url });
    } catch (err) {
      showError({
        message: err instanceof Error ? err.message : "Não foi possível enviar a imagem.",
      });
    }
  }

  async function uploadModalImage(file: File, onUrl: (url: string) => void) {
    try {
      const url = await uploadMediaFile(file);
      onUrl(url);
    } catch (err) {
      showError({
        message: err instanceof Error ? err.message : "Não foi possível enviar a imagem.",
      });
    }
  }

  if (active === "Identidade e capa") {
    const heroUrl = content.settings.heroImageUrl ?? defaultImages.hero;
    return (
      <AdminEditorSurface>
        <AdminTabs
          tabs={[
            { id: "texts", label: "Textos" },
            { id: "media", label: "Fotos" },
            { id: "site", label: "Site" },
            { id: "pages", label: "Páginas" },
          ]}
          value={panelTab}
          onChange={setPanelTab}
        />
        <AdminTabPanel hidden={panelTab !== "texts"}>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="grid gap-4">
              <AdminField label="Nomes do casal" value={draft.couple} onChange={(v) => update("couple", v)} placeholder="Yan & Lee" />
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminField
                  label="Data do casamento"
                  type="date"
                  value={weddingDateFromIso(draft.dateIso)}
                  onChange={(value) => updateWeddingDateTime(value, weddingTimeFromIso(draft.dateIso))}
                />
                <AdminField
                  label="Horário (contador)"
                  type="time"
                  value={weddingTimeFromIso(draft.dateIso)}
                  onChange={(value) => updateWeddingDateTime(weddingDateFromIso(draft.dateIso), value)}
                  hint="Define o momento exato do contador regressivo."
                />
              </div>
              <AdminField label="Cidade / local" value={draft.locationLabel} onChange={(v) => update("locationLabel", v)} placeholder="Curitiba, PR" hint="Exibida na capa, rodapé e clima." />
              <AdminTextarea label="Mensagem de boas-vindas" value={draft.welcome} onChange={(v) => update("welcome", v)} hint="Exibida na home, abaixo do contador." />
            </div>
            <div className="min-w-0">
              <p className="mb-3 text-xs font-medium text-muted-foreground">Prévia da capa</p>
              <AdminHeroPreview
                couple={draft.couple}
                dateLabel={derivedDateLabel}
                welcome=""
                heroUrl={heroUrl}
                heroObjectPosition={content.settings.heroObjectPosition}
              />
            </div>
          </div>
        </AdminTabPanel>
        <AdminTabPanel hidden={panelTab !== "media"}>
          <div className="grid gap-6 lg:grid-cols-2">
            <AdminMediaField
              label="Foto de capa"
              aspect="hero"
              imageUrl={content.settings.heroImageUrl}
              objectPosition={content.settings.heroObjectPosition}
              onImageUrlChange={(url) => updateSettings({ heroImageUrl: url })}
              onObjectPositionChange={(value) => updateSettings({ heroObjectPosition: value })}
              onUploadFile={(file) => uploadSettingsImage(file, "heroImageUrl")}
            />
            <AdminMediaField
              label="Foto da história (home)"
              aspect="story"
              imageUrl={content.settings.storyImageUrl}
              objectPosition={content.settings.storyObjectPosition}
              onImageUrlChange={(url) => updateSettings({ storyImageUrl: url })}
              onObjectPositionChange={(value) => updateSettings({ storyObjectPosition: value })}
              onUploadFile={(file) => uploadSettingsImage(file, "storyImageUrl")}
            />
          </div>
        </AdminTabPanel>
        <AdminTabPanel hidden={panelTab !== "site"}>
          <div className="grid gap-8">
            <AdminField label="Descrição do site (SEO)" value={draft.metaDescription} onChange={(v) => update("metaDescription", v)} hint="Usada em resultados de busca e compartilhamentos." />
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">Página inicial</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminField label="Chamada da capa" value={content.settings.publicCopy.home.heroEyebrow} onChange={(v) => patchPublicCopySection("home", "heroEyebrow", v)} />
                <AdminField label="Intro do contador" value={content.settings.publicCopy.home.countdownIntro} onChange={(v) => patchPublicCopySection("home", "countdownIntro", v)} />
                <AdminField label="Destaque da história" value={content.settings.publicCopy.home.storyEyebrow} onChange={(v) => patchPublicCopySection("home", "storyEyebrow", v)} />
                <AdminField label="Título da história" value={content.settings.publicCopy.home.storyTitle} onChange={(v) => patchPublicCopySection("home", "storyTitle", v)} />
                <AdminField label="Seção locais" value={content.settings.publicCopy.home.venueEyebrow} onChange={(v) => patchPublicCopySection("home", "venueEyebrow", v)} />
                <AdminField label="Título do grande dia" value={content.settings.publicCopy.home.venueTitle} onChange={(v) => patchPublicCopySection("home", "venueTitle", v)} />
                <AdminField label="Destaque do local" value={content.settings.publicCopy.home.highlightTitle} onChange={(v) => patchPublicCopySection("home", "highlightTitle", v)} />
              </div>
              <AdminTextarea label="Texto do destaque" value={content.settings.publicCopy.home.highlightCopy} onChange={(v) => patchPublicCopySection("home", "highlightCopy", v)} />
            </div>
            <div className="space-y-4">
              <h3 className="text-sm font-semibold">História, casamento e convidados</h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <AdminField label="História — título" value={content.settings.publicCopy.historia.heroTitle} onChange={(v) => patchPublicCopySection("historia", "heroTitle", v)} />
                <AdminField label="História — galeria" value={content.settings.publicCopy.historia.galleryTitle} onChange={(v) => patchPublicCopySection("historia", "galleryTitle", v)} />
                <AdminField label="Casamento — título" value={content.settings.publicCopy.casamento.heroTitle} onChange={(v) => patchPublicCopySection("casamento", "heroTitle", v)} />
                <AdminField label="O grande dia — programa" value={content.settings.publicCopy.casamento.scheduleTitle} onChange={(v) => patchPublicCopySection("casamento", "scheduleTitle", v)} />
                <AdminField label="Pessoas — título" value={content.settings.publicCopy.pessoas.heroTitle} onChange={(v) => patchPublicCopySection("pessoas", "heroTitle", v)} />
                <AdminField label="Confirmação de presença — título" value={content.settings.publicCopy.rsvp.heroTitle} onChange={(v) => patchPublicCopySection("rsvp", "heroTitle", v)} />
              </div>
              <AdminTextarea label="História — introdução" value={content.settings.publicCopy.historia.heroCopy} onChange={(v) => patchPublicCopySection("historia", "heroCopy", v)} />
              <AdminTextarea label="Casamento — introdução" value={content.settings.publicCopy.casamento.heroCopy} onChange={(v) => patchPublicCopySection("casamento", "heroCopy", v)} />
              <AdminTextarea label="Pessoas — introdução" value={content.settings.publicCopy.pessoas.heroCopy} onChange={(v) => patchPublicCopySection("pessoas", "heroCopy", v)} />
              <AdminTextarea label="Mural — introdução" value={content.settings.publicCopy.mural.heroCopy} onChange={(v) => patchPublicCopySection("mural", "heroCopy", v)} />
            </div>
          </div>
        </AdminTabPanel>
        <AdminTabPanel hidden={panelTab !== "pages"}>
          <AdminPageVisibilityPanel
            value={draft.pageVisibility}
            onChange={(pageVisibility) => setDraft((current) => current ? { ...current, pageVisibility } : current)}
          />
        </AdminTabPanel>
      </AdminEditorSurface>
    );
  }

  if (active === "Evento") {
    function saveScheduleItem() {
      const form = scheduleModal.form;
      const isCreate = scheduleModal.isCreate;
      if (isCreate) {
        onContentPatch((current) => ({
          ...current,
          schedule: [...current.schedule, {
            id: tempId(),
            time: form.time,
            title: form.title,
            description: form.description,
            sortOrder: current.schedule.length + 1,
          }],
        }));
      } else if (scheduleModal.editIndex !== undefined) {
        const index = scheduleModal.editIndex;
        onContentPatch((current) => ({
          ...current,
          schedule: current.schedule.map((entry, itemIndex) => (
            itemIndex === index ? { ...entry, time: form.time, title: form.title, description: form.description } : entry
          )),
        }));
      }
      scheduleModal.close();
      showSuccess({ message: isCreate ? "Horário adicionado." : "Horário atualizado." });
    }

    const scheduleActions = (index: number) => (
      <AdminRowActions
        compact
        onEdit={() => {
          const item = content.schedule[index];
          scheduleModal.openEdit(index, { time: item.time, title: item.title, description: item.description });
        }}
        canMoveUp={index > 0}
        canMoveDown={index < content.schedule.length - 1}
        onMoveUp={() => onContentPatch((current) => ({ ...current, schedule: moveListItem(current.schedule, index, index - 1) }))}
        onMoveDown={() => onContentPatch((current) => ({ ...current, schedule: moveListItem(current.schedule, index, index + 1) }))}
        onRemove={() => onContentPatch((current) => ({ ...current, schedule: current.schedule.filter((_, itemIndex) => itemIndex !== index) }))}
        removeConfirmTitle="Remover horário?"
        removeConfirmDescription="Este horário será removido do cronograma. Salve a seção Evento para aplicar no site."
      />
    );

    return (
      <AdminEditorSurface>
        <AdminTabs
          tabs={[
            { id: "ceremony", label: "Cerimônia" },
            { id: "reception", label: "Recepção" },
            { id: "schedule", label: "Cronograma" },
          ]}
          value={panelTab}
          onChange={setPanelTab}
        />
        <AdminTabPanel hidden={panelTab !== "ceremony"}>
          <div className="grid gap-4">
            <AdminField label="Nome do local" value={draft.ceremonyName} onChange={(v) => update("ceremonyName", v)} />
            <AdminField label="Horário" value={draft.ceremonyTime} onChange={(v) => update("ceremonyTime", v)} placeholder="16:00" />
            <AdminField label="Endereço" value={draft.ceremonyAddress} onChange={(v) => update("ceremonyAddress", v)} />
            <AdminMediaField
              label="Foto (home)"
              aspect="chapel"
              imageUrl={content.settings.chapelImageUrl}
              objectPosition={content.settings.chapelObjectPosition}
              onImageUrlChange={(url) => updateSettings({ chapelImageUrl: url })}
              onObjectPositionChange={(value) => updateSettings({ chapelObjectPosition: value })}
              onUploadFile={(file) => uploadSettingsImage(file, "chapelImageUrl")}
            />
          </div>
        </AdminTabPanel>
        <AdminTabPanel hidden={panelTab !== "reception"}>
          <div className="grid gap-4">
            <AdminField label="Nome do local" value={draft.receptionName} onChange={(v) => update("receptionName", v)} />
            <AdminField label="Horário" value={draft.receptionTime} onChange={(v) => update("receptionTime", v)} placeholder="18:30" />
            <AdminField label="Endereço" value={draft.receptionAddress} onChange={(v) => update("receptionAddress", v)} />
            <AdminMediaField
              label="Foto (galeria)"
              aspect="chapel"
              imageUrl={content.settings.receptionImageUrl}
              objectPosition={content.settings.receptionObjectPosition}
              onImageUrlChange={(url) => updateSettings({ receptionImageUrl: url })}
              onObjectPositionChange={(value) => updateSettings({ receptionObjectPosition: value })}
              onUploadFile={(file) => uploadSettingsImage(file, "receptionImageUrl")}
            />
          </div>
        </AdminTabPanel>
        <AdminTabPanel hidden={panelTab !== "schedule"}>
          <AdminItemFormModal
            open={scheduleModal.isOpen}
            title={scheduleModal.isCreate ? "Novo horário" : "Editar horário"}
            onClose={scheduleModal.close}
            onSave={saveScheduleItem}
            saveDisabled={!scheduleModal.form.time.trim() && !scheduleModal.form.title.trim()}
          >
            <div className="grid gap-3">
              <AdminField label="Horário" value={scheduleModal.form.time} onChange={(v) => scheduleModal.setForm({ ...scheduleModal.form, time: v })} placeholder="16:00" />
              <AdminField label="Título" value={scheduleModal.form.title} onChange={(v) => scheduleModal.setForm({ ...scheduleModal.form, title: v })} placeholder="Cerimônia" />
              <AdminTextarea label="Descrição" value={scheduleModal.form.description} onChange={(v) => scheduleModal.setForm({ ...scheduleModal.form, description: v })} />
            </div>
          </AdminItemFormModal>
          <AdminListSection
            title="Cronograma do dia"
            description="Linha do tempo exibida na seção O grande dia."
            addLabel="Adicionar horário"
            className="mt-0"
            onAdd={scheduleModal.openCreate}
          >
            {content.schedule.length === 0 ? (
              <AdminEmptyState
                title="Cronograma vazio"
                description="Monte a programação do dia — cerimônia, coquetel, festa e mais."
                actionLabel="Adicionar primeiro horário"
                onAction={scheduleModal.openCreate}
              />
            ) : (
              <AdminScheduleTimeline>
                {content.schedule.map((item, index) => (
                  <AdminScheduleItem
                    key={item.id}
                    time={item.time}
                    title={item.title}
                    description={item.description}
                    index={index}
                    total={content.schedule.length}
                    actions={scheduleActions(index)}
                  />
                ))}
              </AdminScheduleTimeline>
            )}
          </AdminListSection>
        </AdminTabPanel>
      </AdminEditorSurface>
    );
  }

  if (active === "Pessoas") {
    function savePersonItem() {
      const form = peopleModal.form;
      const isCreate = peopleModal.isCreate;
      if (isCreate) {
        onContentPatch((current) => ({
          ...current,
          people: [...current.people, {
            id: tempId(),
            name: form.name,
            role: form.role,
            description: form.description,
            photoUrl: form.photoUrl,
            photoObjectPosition: form.photoObjectPosition,
            sortOrder: current.people.length + 1,
          }],
        }));
      } else if (peopleModal.editIndex !== undefined) {
        const index = peopleModal.editIndex;
        onContentPatch((current) => ({
          ...current,
          people: current.people.map((item, itemIndex) => (
            itemIndex === index ? {
              ...item,
              name: form.name,
              role: form.role,
              description: form.description,
              photoUrl: form.photoUrl,
              photoObjectPosition: form.photoObjectPosition,
            } : item
          )),
        }));
      }
      peopleModal.close();
      showSuccess({ message: isCreate ? "Pessoa adicionada." : "Pessoa atualizada." });
    }

    const personActions = (index: number) => (
      <AdminRowActions
        compact
        onEdit={() => {
          const person = content.people[index];
          peopleModal.openEdit(index, {
            name: person.name,
            role: person.role,
            description: person.description,
            photoUrl: person.photoUrl,
            photoObjectPosition: person.photoObjectPosition,
          });
        }}
        canMoveUp={index > 0}
        canMoveDown={index < content.people.length - 1}
        onMoveUp={() => onContentPatch((current) => ({ ...current, people: moveListItem(current.people, index, index - 1) }))}
        onMoveDown={() => onContentPatch((current) => ({ ...current, people: moveListItem(current.people, index, index + 1) }))}
        onRemove={() => onContentPatch((current) => ({ ...current, people: current.people.filter((_, itemIndex) => itemIndex !== index) }))}
        removeConfirmTitle="Remover pessoa?"
        removeConfirmDescription={`Tem certeza que deseja remover ${content.people[index]?.name?.trim() ? `"${content.people[index].name}"` : "esta pessoa"}? Salve a seção Pessoas para aplicar no site.`}
      />
    );

    return (
      <AdminEditorSurface>
        <AdminItemFormModal
          open={peopleModal.isOpen}
          title={peopleModal.isCreate ? "Nova pessoa" : "Editar pessoa"}
          onClose={peopleModal.close}
          onSave={savePersonItem}
          saveDisabled={!peopleModal.form.name.trim()}
        >
          <div className="grid gap-3">
            <AdminField label="Nome" value={peopleModal.form.name} onChange={(v) => peopleModal.setForm({ ...peopleModal.form, name: v })} />
            <AdminField label="Função" value={peopleModal.form.role} onChange={(v) => peopleModal.setForm({ ...peopleModal.form, role: v })} placeholder="Padrinho" />
            <AdminTextarea label="Descrição" value={peopleModal.form.description} onChange={(v) => peopleModal.setForm({ ...peopleModal.form, description: v })} />
            <AdminMediaField
              label="Foto"
              aspect="person"
              compact
              imageUrl={peopleModal.form.photoUrl}
              objectPosition={peopleModal.form.photoObjectPosition}
              onImageUrlChange={(url) => peopleModal.setForm({ ...peopleModal.form, photoUrl: url })}
              onObjectPositionChange={(value) => peopleModal.setForm({ ...peopleModal.form, photoObjectPosition: value })}
              onUploadFile={(file) => uploadModalImage(file, (url) => {
                peopleModal.setForm({ ...peopleModal.form, photoUrl: url });
              })}
            />
          </div>
        </AdminItemFormModal>
        <AdminListSection
          title="Equipe do casamento"
          description="Exibida na página Pessoas."
          addLabel="Adicionar pessoa"
          className="mt-0"
          onAdd={peopleModal.openCreate}
        >
          {content.people.length === 0 ? (
            <AdminEmptyState
              icon={<Users size={20} />}
              title="Nenhuma pessoa cadastrada"
              description="Adicione padrinhos, pais, damas e pajens com foto e descrição."
              actionLabel="Adicionar primeira pessoa"
              onAction={peopleModal.openCreate}
            />
          ) : null}
          <div className="space-y-4">
            {content.people.map((person, index) => (
              <AdminPersonCard
                key={person.id}
                name={person.name}
                role={person.role}
                description={person.description}
                photoUrl={person.photoUrl}
                photoObjectPosition={person.photoObjectPosition}
                actions={personActions(index)}
              />
            ))}
          </div>
        </AdminListSection>
      </AdminEditorSurface>
    );
  }

  if (active === "Traje") {
    function saveDressTipItem() {
      const form = dressTipModal.form;
      const isCreate = dressTipModal.isCreate;
      if (isCreate) {
        onContentPatch((current) => ({
          ...current,
          dressCodeTips: [...current.dressCodeTips, { id: tempId(), text: form.text, sortOrder: current.dressCodeTips.length + 1 }],
        }));
      } else if (dressTipModal.editIndex !== undefined) {
        const index = dressTipModal.editIndex;
        onContentPatch((current) => ({
          ...current,
          dressCodeTips: current.dressCodeTips.map((item, itemIndex) => (
            itemIndex === index ? { ...item, text: form.text } : item
          )),
        }));
      }
      dressTipModal.close();
      showSuccess({ message: isCreate ? "Orientação adicionada." : "Orientação atualizada." });
    }

    function saveDressImageItem() {
      const form = dressImageModal.form;
      const isCreate = dressImageModal.isCreate;
      if (isCreate) {
        onContentPatch((current) => ({
          ...current,
          dressCodeImages: [...current.dressCodeImages, {
            id: tempId(),
            url: form.url,
            objectPosition: form.objectPosition,
            sortOrder: current.dressCodeImages.length + 1,
          }],
        }));
      } else if (dressImageModal.editIndex !== undefined) {
        const index = dressImageModal.editIndex;
        onContentPatch((current) => ({
          ...current,
          dressCodeImages: current.dressCodeImages.map((item, itemIndex) => (
            itemIndex === index ? { ...item, url: form.url, objectPosition: form.objectPosition } : item
          )),
        }));
      }
      dressImageModal.close();
      showSuccess({ message: isCreate ? "Imagem adicionada." : "Imagem atualizada." });
    }

    const tipActions = (index: number) => (
      <AdminRowActions
        compact
        onEdit={() => dressTipModal.openEdit(index, { text: content.dressCodeTips[index].text })}
        canMoveUp={index > 0}
        canMoveDown={index < content.dressCodeTips.length - 1}
        onMoveUp={() => onContentPatch((current) => ({ ...current, dressCodeTips: moveListItem(current.dressCodeTips, index, index - 1) }))}
        onMoveDown={() => onContentPatch((current) => ({ ...current, dressCodeTips: moveListItem(current.dressCodeTips, index, index + 1) }))}
        onRemove={() => onContentPatch((current) => ({ ...current, dressCodeTips: current.dressCodeTips.filter((_, itemIndex) => itemIndex !== index) }))}
        removeConfirmTitle="Remover dica?"
        removeConfirmDescription="Esta orientação será removida da página de traje. Salve a seção Traje para aplicar no site."
      />
    );

    const dressActions = (index: number) => (
      <AdminRowActions
        compact
        onEdit={() => {
          const image = content.dressCodeImages[index];
          dressImageModal.openEdit(index, { url: image.url, objectPosition: image.objectPosition });
        }}
        canMoveUp={index > 0}
        canMoveDown={index < content.dressCodeImages.length - 1}
        onMoveUp={() => onContentPatch((current) => ({ ...current, dressCodeImages: moveListItem(current.dressCodeImages, index, index - 1) }))}
        onMoveDown={() => onContentPatch((current) => ({ ...current, dressCodeImages: moveListItem(current.dressCodeImages, index, index + 1) }))}
        onRemove={() => onContentPatch((current) => ({ ...current, dressCodeImages: current.dressCodeImages.filter((_, itemIndex) => itemIndex !== index) }))}
        removeConfirmTitle="Remover imagem de referência?"
        removeConfirmDescription="Esta imagem será removida da página de traje. Salve a seção Traje para aplicar no site."
      />
    );

    return (
      <AdminEditorSurface>
        <AdminCard title="Estilo do evento" description="Título e texto introdutório da página de traje.">
          <div className="grid gap-4">
            <AdminField label="Estilo" value={draft.dressCode} onChange={(v) => update("dressCode", v)} placeholder="Esporte fino" />
            <AdminTextarea label="Descrição" value={draft.dressCodeDescription} onChange={(v) => update("dressCodeDescription", v)} />
          </div>
        </AdminCard>

        <AdminCard title="Dress code por público" description="Orientações separadas exibidas em blocos na página pública.">
          <div className="grid gap-8">
            <div className="grid gap-4">
              <AdminTextarea label="Dress code — Damas" value={draft.dressCodeWomen} onChange={(v) => update("dressCodeWomen", v)} />
              <DressCodeColorEditor
                label="Cores — Damas"
                colors={content.settings.dressCodeWomenColors}
                onChange={(colors) => updateSettings({ dressCodeWomenColors: colors })}
              />
            </div>
            <div className="grid gap-4">
              <AdminTextarea label="Dress code — Cavalheiros" value={draft.dressCodeMen} onChange={(v) => update("dressCodeMen", v)} />
              <DressCodeColorEditor
                label="Cores — Cavalheiros"
                colors={content.settings.dressCodeMenColors}
                onChange={(colors) => updateSettings({ dressCodeMenColors: colors })}
              />
            </div>
          </div>
        </AdminCard>

        <AdminItemFormModal
          open={dressTipModal.isOpen}
          title={dressTipModal.isCreate ? "Nova orientação" : "Editar orientação"}
          onClose={dressTipModal.close}
          onSave={saveDressTipItem}
          saveDisabled={!dressTipModal.form.text.trim()}
        >
          <AdminTextarea label="Texto da dica" value={dressTipModal.form.text} onChange={(v) => dressTipModal.setForm({ ...dressTipModal.form, text: v })} />
        </AdminItemFormModal>
        <AdminItemFormModal
          open={dressImageModal.isOpen}
          title={dressImageModal.isCreate ? "Nova imagem de referência" : "Editar imagem de referência"}
          onClose={dressImageModal.close}
          onSave={saveDressImageItem}
        >
          <AdminMediaField
            label="Imagem"
            aspect="dress"
            imageUrl={dressImageModal.form.url || null}
            objectPosition={dressImageModal.form.objectPosition}
            onImageUrlChange={(url) => dressImageModal.setForm({ ...dressImageModal.form, url: url ?? "" })}
            onObjectPositionChange={(value) => dressImageModal.setForm({ ...dressImageModal.form, objectPosition: value })}
            onUploadFile={(file) => uploadModalImage(file, (url) => {
              dressImageModal.setForm({ ...dressImageModal.form, url });
            })}
          />
        </AdminItemFormModal>
        <AdminListSection
          title="Orientações"
          description="Dicas curtas exibidas como lista na página."
          addLabel="Adicionar dica"
          onAdd={dressTipModal.openCreate}
        >
          {content.dressCodeTips.length === 0 ? (
            <AdminEmptyState
              title="Sem orientações"
              description="Adicione dicas sobre cores, calçados ou clima."
              actionLabel="Adicionar primeira dica"
              onAction={dressTipModal.openCreate}
            />
          ) : null}
          {content.dressCodeTips.map((tip, index) => (
            <AdminDressTipCard
              key={tip.id}
              text={tip.text}
              index={index}
              actions={tipActions(index)}
            />
          ))}
        </AdminListSection>

        <AdminListSection
          title="Imagens de referência"
          description="Inspirações visuais em grade na página de traje."
          addLabel="Adicionar imagem"
          onAdd={dressImageModal.openCreate}
        >
          {content.dressCodeImages.length === 0 ? (
            <AdminEmptyState
              icon={<Image size={20} aria-hidden="true" />}
              title="Sem imagens de referência"
              description="Envie fotos de inspiração para o dress code."
              actionLabel="Adicionar imagem"
              onAction={dressImageModal.openCreate}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {content.dressCodeImages.map((image, index) => (
                <AdminMediaItemCard
                  key={image.id}
                  label={`Referência ${index + 1}`}
                  imageUrl={image.url || null}
                  objectPosition={image.objectPosition}
                  actions={dressActions(index)}
                />
              ))}
            </div>
          )}
        </AdminListSection>
      </AdminEditorSurface>
    );
  }

  if (active === "História e galeria") {
    function saveChapterItem() {
      const form = chapterModal.form;
      const isCreate = chapterModal.isCreate;
      if (isCreate) {
        onContentPatch((current) => ({
          ...current,
          storyChapters: [...current.storyChapters, {
            id: tempId(),
            year: form.year,
            title: form.title,
            description: form.description,
            sortOrder: current.storyChapters.length + 1,
          }],
        }));
      } else if (chapterModal.editIndex !== undefined) {
        const index = chapterModal.editIndex;
        onContentPatch((current) => ({
          ...current,
          storyChapters: current.storyChapters.map((item, itemIndex) => (
            itemIndex === index ? { ...item, year: form.year, title: form.title, description: form.description } : item
          )),
        }));
      }
      chapterModal.close();
      showSuccess({ message: isCreate ? "Capítulo adicionado." : "Capítulo atualizado." });
    }

    function saveGalleryItem() {
      const form = galleryModal.form;
      const isCreate = galleryModal.isCreate;
      if (isCreate) {
        onContentPatch((current) => ({
          ...current,
          galleryImages: [...current.galleryImages, {
            id: tempId(),
            url: form.url,
            caption: form.caption,
            objectPosition: form.objectPosition,
            sortOrder: current.galleryImages.length + 1,
          }],
        }));
      } else if (galleryModal.editIndex !== undefined) {
        const index = galleryModal.editIndex;
        onContentPatch((current) => ({
          ...current,
          galleryImages: current.galleryImages.map((item, itemIndex) => (
            itemIndex === index ? { ...item, url: form.url, caption: form.caption, objectPosition: form.objectPosition } : item
          )),
        }));
      }
      galleryModal.close();
      showSuccess({ message: isCreate ? "Foto adicionada." : "Foto atualizada." });
    }

    const chapterActions = (index: number) => (
      <AdminRowActions
        compact
        onEdit={() => {
          const chapter = content.storyChapters[index];
          chapterModal.openEdit(index, { year: chapter.year, title: chapter.title, description: chapter.description });
        }}
        canMoveUp={index > 0}
        canMoveDown={index < content.storyChapters.length - 1}
        onMoveUp={() => onContentPatch((current) => ({ ...current, storyChapters: moveListItem(current.storyChapters, index, index - 1) }))}
        onMoveDown={() => onContentPatch((current) => ({ ...current, storyChapters: moveListItem(current.storyChapters, index, index + 1) }))}
        onRemove={() => onContentPatch((current) => ({ ...current, storyChapters: current.storyChapters.filter((_, itemIndex) => itemIndex !== index) }))}
        removeConfirmTitle="Remover capítulo?"
        removeConfirmDescription="Este capítulo será removido da história. Salve a seção História e galeria para aplicar no site."
      />
    );
    const galleryActions = (index: number) => (
      <AdminRowActions
        compact
        onEdit={() => {
          const image = content.galleryImages[index];
          galleryModal.openEdit(index, { url: image.url, caption: image.caption, objectPosition: image.objectPosition });
        }}
        canMoveUp={index > 0}
        canMoveDown={index < content.galleryImages.length - 1}
        onMoveUp={() => onContentPatch((current) => ({ ...current, galleryImages: moveListItem(current.galleryImages, index, index - 1) }))}
        onMoveDown={() => onContentPatch((current) => ({ ...current, galleryImages: moveListItem(current.galleryImages, index, index + 1) }))}
        onRemove={() => onContentPatch((current) => ({ ...current, galleryImages: current.galleryImages.filter((_, itemIndex) => itemIndex !== index) }))}
        removeConfirmTitle="Remover foto?"
        removeConfirmDescription="Esta foto será removida da galeria. Salve a seção História e galeria para aplicar no site."
      />
    );

    return (
      <AdminEditorSurface>
        <AdminTabs
          tabs={[
            { id: "story", label: "História" },
            { id: "gallery", label: "Galeria" },
          ]}
          value={panelTab}
          onChange={setPanelTab}
        />
        <AdminTabPanel hidden={panelTab !== "story"}>
        <AdminItemFormModal
          open={chapterModal.isOpen}
          title={chapterModal.isCreate ? "Novo capítulo" : "Editar capítulo"}
          onClose={chapterModal.close}
          onSave={saveChapterItem}
          saveDisabled={!chapterModal.form.title.trim() && !chapterModal.form.year.trim()}
        >
          <div className="grid gap-3">
            <AdminField label="Ano" value={chapterModal.form.year} onChange={(v) => chapterModal.setForm({ ...chapterModal.form, year: v })} placeholder="2020" />
            <AdminField label="Título" value={chapterModal.form.title} onChange={(v) => chapterModal.setForm({ ...chapterModal.form, title: v })} />
            <AdminTextarea label="Descrição" value={chapterModal.form.description} onChange={(v) => chapterModal.setForm({ ...chapterModal.form, description: v })} />
          </div>
        </AdminItemFormModal>
        <AdminListSection
          title="Capítulos da história"
          description="Linha do tempo na página Nossa história."
          addLabel="Adicionar capítulo"
          className="mt-0"
          onAdd={chapterModal.openCreate}
        >
          {content.storyChapters.length === 0 ? (
            <AdminEmptyState
              title="História vazia"
              description="Adicione marcos importantes da relação — primeiro encontro, pedido, etc."
              actionLabel="Adicionar capítulo"
              onAction={chapterModal.openCreate}
            />
          ) : (
            <ol className="space-y-0">
              {content.storyChapters.map((chapter, index) => (
                <AdminStoryChapter
                  key={chapter.id}
                  year={chapter.year}
                  title={chapter.title}
                  description={chapter.description}
                  index={index}
                  actions={chapterActions(index)}
                />
              ))}
            </ol>
          )}
        </AdminListSection>
        </AdminTabPanel>
        <AdminTabPanel hidden={panelTab !== "gallery"}>
        <AdminItemFormModal
          open={galleryModal.isOpen}
          title={galleryModal.isCreate ? "Nova foto" : "Editar foto"}
          onClose={galleryModal.close}
          onSave={saveGalleryItem}
        >
          <AdminMediaField
            label="Foto"
            aspect="gallery"
            imageUrl={galleryModal.form.url || null}
            objectPosition={galleryModal.form.objectPosition}
            caption={galleryModal.form.caption}
            onCaptionChange={(value) => galleryModal.setForm({ ...galleryModal.form, caption: value })}
            onImageUrlChange={(url) => galleryModal.setForm({ ...galleryModal.form, url: url ?? "" })}
            onObjectPositionChange={(value) => galleryModal.setForm({ ...galleryModal.form, objectPosition: value })}
            onUploadFile={(file) => uploadModalImage(file, (url) => {
              galleryModal.setForm({ ...galleryModal.form, url });
            })}
          />
        </AdminItemFormModal>
        <AdminListSection
          title="Galeria de fotos"
          description="Grade de memórias com legenda e enquadramento."
          addLabel="Adicionar foto"
          className="mt-0"
          onAdd={galleryModal.openCreate}
        >
          {content.galleryImages.length === 0 ? (
            <AdminEmptyState
              icon={<Image size={20} aria-hidden="true" />}
              title="Galeria vazia"
              description="Envie fotos do casal para a página Nossa história."
              actionLabel="Adicionar primeira foto"
              onAction={galleryModal.openCreate}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {content.galleryImages.map((image, index) => (
                <AdminMediaItemCard
                  key={image.id}
                  label={image.caption || `Foto ${index + 1}`}
                  imageUrl={image.url || null}
                  objectPosition={image.objectPosition}
                  caption={image.caption}
                  actions={galleryActions(index)}
                />
              ))}
            </div>
          )}
        </AdminListSection>
        </AdminTabPanel>
      </AdminEditorSurface>
    );
  }

  if (active === "Mural e FAQ") {
    const pending = messages.filter((message) => message.status === "pending");

    function saveFaqItem() {
      const form = faqModal.form;
      const isCreate = faqModal.isCreate;
      if (isCreate) {
        onContentPatch((current) => ({
          ...current,
          faq: [...current.faq, { id: tempId(), question: form.question, answer: form.answer, sortOrder: current.faq.length + 1 }],
        }));
      } else if (faqModal.editIndex !== undefined) {
        const index = faqModal.editIndex;
        onContentPatch((current) => ({
          ...current,
          faq: current.faq.map((entry, itemIndex) => (
            itemIndex === index ? { ...entry, question: form.question, answer: form.answer } : entry
          )),
        }));
      }
      faqModal.close();
      showSuccess({ message: isCreate ? "Pergunta adicionada." : "Pergunta atualizada." });
    }

    const faqActions = (index: number) => (
      <AdminRowActions
        compact
        onEdit={() => {
          const item = content.faq[index];
          faqModal.openEdit(index, { question: item.question, answer: item.answer });
        }}
        canMoveUp={index > 0}
        canMoveDown={index < content.faq.length - 1}
        onMoveUp={() => onContentPatch((current) => ({ ...current, faq: moveListItem(current.faq, index, index - 1) }))}
        onMoveDown={() => onContentPatch((current) => ({ ...current, faq: moveListItem(current.faq, index, index + 1) }))}
        onRemove={() => onContentPatch((current) => ({ ...current, faq: current.faq.filter((_, itemIndex) => itemIndex !== index) }))}
        removeConfirmTitle="Remover pergunta?"
        removeConfirmDescription="Esta pergunta será removida do FAQ. Salve a seção Mural e FAQ para aplicar no site."
      />
    );

    return (
      <AdminEditorSurface>
        <AdminCard title="Recados pendentes" description={`${pending.length} aguardando sua aprovação`} icon={adminSectionIcons.messages}>
          {pending.length === 0 ? (
            <AdminEmptyState
              icon={<MessageSquare size={20} />}
              title="Nenhum recado pendente"
              description="Recados aprovados aparecem no mural público."
            />
          ) : (
            <div className="space-y-3">
              {pending.map((message) => (
                <AdminMessageCard
                  key={message.id}
                  author={message.author}
                  text={message.text}
                  onApprove={() => onModerate(message.id, "approved")}
                  onReject={() => onModerate(message.id, "rejected")}
                />
              ))}
            </div>
          )}
        </AdminCard>

        <AdminItemFormModal
          open={faqModal.isOpen}
          title={faqModal.isCreate ? "Nova pergunta" : "Editar pergunta"}
          onClose={faqModal.close}
          onSave={saveFaqItem}
          saveDisabled={!faqModal.form.question.trim()}
        >
          <div className="grid gap-3">
            <AdminField label="Pergunta" value={faqModal.form.question} onChange={(v) => faqModal.setForm({ ...faqModal.form, question: v })} />
            <AdminTextarea label="Resposta" value={faqModal.form.answer} onChange={(v) => faqModal.setForm({ ...faqModal.form, answer: v })} />
          </div>
        </AdminItemFormModal>
        <AdminListSection
          title="Perguntas frequentes"
          description="Exibidas na página do mural para orientar convidados."
          addLabel="Adicionar pergunta"
          onAdd={faqModal.openCreate}
        >
          {content.faq.length === 0 ? (
            <AdminEmptyState
              title="FAQ vazio"
              description="Antecipe dúvidas sobre traje, horários, presentes e estacionamento."
              actionLabel="Adicionar pergunta"
              onAction={faqModal.openCreate}
            />
          ) : (
            <div className="space-y-4">
              {content.faq.map((item, index) => (
                <AdminFaqCard
                  key={item.id}
                  question={item.question}
                  answer={item.answer}
                  index={index}
                  actions={faqActions(index)}
                />
              ))}
            </div>
          )}
        </AdminListSection>
      </AdminEditorSurface>
    );
  }

  return <AdminEditorSurface />;
}

function AdminConvidadosSettings({
  rsvpMaxCompanions,
  rsvpSuccessMessage,
  onMaxCompanionsChange,
  onSuccessMessageChange,
}: {
  rsvpMaxCompanions: number;
  rsvpSuccessMessage: string;
  onMaxCompanionsChange: (value: number) => void;
  onSuccessMessageChange: (value: string) => void;
}) {
  return (
    <AdminEditorSurface>
      <div className="grid gap-6 lg:grid-cols-2">
        <AdminCard title="Crianças" description="Máximo de crianças que cada resposta pode incluir.">
          <AdminCompanionStepper
            value={rsvpMaxCompanions}
            onChange={onMaxCompanionsChange}
            max={10}
          />
        </AdminCard>
        <AdminCard title="Mensagem de sucesso" description="Exibida após a confirmação.">
          <AdminTextarea
            label="Texto de confirmação"
            value={rsvpSuccessMessage}
            onChange={onSuccessMessageChange}
            placeholder="Obrigado por confirmar! Mal podemos esperar para celebrar com você."
          />
        </AdminCard>
      </div>
    </AdminEditorSurface>
  );
}

