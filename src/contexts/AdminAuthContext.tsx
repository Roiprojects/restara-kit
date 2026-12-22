import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

interface AdminAuthContextType {
  isAdminAuthenticated: boolean;
  loginAdmin: () => void;
  logoutAdmin: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextType>({
  isAdminAuthenticated: false,
  loginAdmin: () => {},
  logoutAdmin: () => {},
});

export const useAdminAuth = () => useContext(AdminAuthContext);

export const AdminAuthProvider = ({ children }: { children: ReactNode }) => {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(
    () => sessionStorage.getItem("admin_otp_auth") === "true"
  );

  const loginAdmin = useCallback(() => {
    sessionStorage.setItem("admin_otp_auth", "true");
    setIsAdminAuthenticated(true);
  }, []);

  const logoutAdmin = useCallback(() => {
    sessionStorage.removeItem("admin_otp_auth");
    setIsAdminAuthenticated(false);
  }, []);

  return (
    <AdminAuthContext.Provider value={{ isAdminAuthenticated, loginAdmin, logoutAdmin }}>
      {children}
    </AdminAuthContext.Provider>
  );
};
