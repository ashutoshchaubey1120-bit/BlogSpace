
import { useSelector } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";

function getSafeRedirectPath(from) {
    return typeof from === "string" &&
        from.startsWith("/") &&
        !from.startsWith("//")
        ? from
        : "/";
}

export default function AuthLayout({ children, authentication = true }) {
    const authStatus = useSelector((state) => state.auth.status);
    const location = useLocation();

    if (authentication && !authStatus) {
        return (
            <Navigate
                to="/login"
                state={{ from: `${location.pathname}${location.search}` }}
                replace
            />
        );
    }

    if (!authentication && authStatus) {
        return (
            <Navigate
                to={getSafeRedirectPath(location.state?.from)}
                replace
            />
        );
    }

    return <>{children}</>;
}
