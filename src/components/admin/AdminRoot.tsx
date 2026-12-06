import { adminFonts } from "@/app/admin/fonts";

const initTheme = `try{var t=localStorage.getItem("admin-theme");if(t==="light"||t==="dark")document.currentScript.parentElement.dataset.theme=t}catch(e){}`;

/** Themed wrapper shared by the admin panel and the login page. */
export function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <div className={`admin-shell ${adminFonts} font-serif`} suppressHydrationWarning>
      <script dangerouslySetInnerHTML={{ __html: initTheme }} />
      {children}
    </div>
  );
}
