import { Box, Stack, UnstyledButton, Divider } from "@mantine/core";
import { useNavigate, useLocation } from "react-router-dom";
import type { Icon } from "@tabler/icons-react";
import {
  IconUserSearch,
  IconZoomCheck,
  IconCreditCardPay,
  IconCircleCheck,
  IconAward,
  IconLogout,
  IconDashboard,
  IconStereoGlasses,
  IconSunglasses,
} from "@tabler/icons-react";
import { HEADER_HEIGHT } from "./Header.tsx";
import { logout } from "../utils/auth.ts";

export const LEFT_SIDEBAR_WIDTH = 220;

const NAV_ITEMS: { label: string; href: string; icon: Icon }[] = [
  { label: "Dashboard", href: "/marka/dashboard", icon: IconDashboard },
  { label: "Sözleşmeler", href: "/marka/sozlesmeler", icon: IconCreditCardPay },
  { label: "İzlenen Firmalar", href: "/marka/musteriler", icon: IconStereoGlasses },
  { label: "İzlenen Markalar", href: "/marka/izleme", icon: IconSunglasses },
  { label: "Uzman İnceleme", href: "/marka/uzman-inceleme", icon: IconUserSearch },
  { label: "Uzman İnceleme2", href: "/marka/uzman-inceleme2", icon: IconUserSearch },
  { label: "Uzman İnceleme3", href: "/marka/uzman-inceleme3", icon: IconUserSearch },
  { label: "Uzman İnceleme 4", href: "/marka/uzman-inceleme4", icon: IconUserSearch },
  { label: "Benzerlik Araştırması", href: "/marka/benzerlik", icon: IconZoomCheck },
  { label: "BISK Onay", href: "/marka/bisk-onay", icon: IconAward },
  { label: "Değerlendirilenler", href: "/marka/onaylananlar", icon: IconCircleCheck },
];

export default function LeftSidebar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/giris");
  };

  return (
    <Box
      sx={{
        position: "fixed",
        top: HEADER_HEIGHT,
        left: 0,
        width: LEFT_SIDEBAR_WIDTH,
        height: `calc(100vh - ${HEADER_HEIGHT}px)`,
        backgroundColor: "#ffffff",
        borderRight: "1.5px solid #dddbe9",
        display: "flex",
        flexDirection: "column",
        zIndex: 100,
      }}
    >
      {/* Nav menüler */}
      <Stack spacing={0} sx={{ flex: 1, overflowY: "auto", paddingTop: 0 }}>
        {NAV_ITEMS.map(({ label, href, icon: NavIcon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Box key={href}>
              <UnstyledButton
                onClick={() => navigate(href)}
                sx={{
                  width: "100%",
                  padding: "12px 24px",
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  color: active ? "#2A2459" : "#3d3b6e",
                  fontWeight: active ? 500 : 400,
                  fontSize: 13,
                  backgroundColor: active ? "#EEEDF7" : "transparent",
                  transition: "background-color 120ms",
                  "&:hover": {
                    backgroundColor: "#EEEDF7",
                    color: "#2A2459",
                  },
                }}
              >
                <NavIcon
                  size={17}
                  stroke={active ? 2 : 1.6}
                  style={{ flexShrink: 0 }}
                />
                {label}
              </UnstyledButton>
              <Divider color="#dddbe9" />
            </Box>
          );
        })}
      </Stack>

      {/* Çıkış Yap */}
      <Box>
        <Divider color="#dddbe9" />
        <UnstyledButton
          onClick={handleLogout}
          sx={{
            width: "100%",
            padding: "12px 24px",
            display: "flex",
            alignItems: "center",
            gap: 16,
            color: "#e03131",
            fontSize: 13,
            fontWeight: 500,
            transition: "background-color 120ms",
            "&:hover": { backgroundColor: "#fff5f5" },
          }}
        >
          <IconLogout size={17} stroke={1.6} style={{ flexShrink: 0 }} />
          Çıkış Yap
        </UnstyledButton>
      </Box>
    </Box>
  );
}
