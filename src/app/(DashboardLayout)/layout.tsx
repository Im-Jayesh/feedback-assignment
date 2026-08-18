'use client';

import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import List from '@mui/material/List';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  IconLayoutDashboard,
  IconArchive,
  IconChecklist,
  IconChartBar,
  IconMenu2,
  IconLogout,
  IconChevronLeft,
  IconChevronRight,
  IconMessageCircle2,
  IconSun,
  IconMoon,
} from '@tabler/icons-react';
import { useAppTheme } from '@/utils/theme/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { PageTransition } from '@/components/ui/PageTransition';

const DRAWER_WIDTH = 260;
const COLLAPSED_DRAWER_WIDTH = 88;

const NAVIGATION = [
  {
    label: 'Dashboard',
    path: '/dashboard',
    icon: <IconLayoutDashboard size={18} />,
  },
  {
    label: 'Feedbacks',
    path: '/feedback',
    icon: <IconMessageCircle2 size={18} />,
  },
  {
    label: 'Action Tracker',
    path: '/actions',
    icon: <IconChecklist size={18} />,
  },
  {
    label: 'Product Insights',
    path: '/insights',
    icon: <IconChartBar size={18} />,
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { mode, toggleTheme } = useAppTheme();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleCollapseToggle = () => {
    setIsCollapsed(!isCollapsed);
  };

  const renderNavGroup = (title: string, items: typeof NAVIGATION) => (
    <Box sx={{ mb: 3 }}>
      {!isCollapsed && (
        <Typography
          variant="caption"
          sx={{
            px: 2,
            pb: 1,
            display: 'block',
            fontWeight: 700,
            color: '#444444',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            fontSize: '0.65rem',
          }}
        >
          {title}
        </Typography>
      )}
      <List disablePadding>
        {items.map((item) => {
          const isActive =
            pathname === item.path ||
            (item.path === '/feedback' && pathname.startsWith('/feedback'));

          return (
            <ListItem key={item.label} disablePadding sx={{ mb: 0.5 }}>
              <Link
                href={item.path}
                style={{
                  textDecoration: 'none',
                  width: '100%',
                  color: 'inherit',
                }}
              >
                <ListItemButton
                  selected={isActive}
                  sx={{
                    borderRadius: 3,
                    py: 1,
                    px: 2,
                    mx: 1.5,
                    width: 'calc(100% - 24px)',
                    backgroundColor: isActive
                      ? '#ffffff !important'
                      : 'transparent',
                    color: isActive ? '#000000' : '#888888',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      backgroundColor: isActive
                        ? '#ffffff'
                        : 'rgba(255,255,255,0.05)',
                      color: isActive ? '#000000' : '#ffffff',
                      '& .MuiListItemIcon-root': {
                        color: isActive ? '#000000' : '#ffffff',
                      },
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: isCollapsed ? 'auto' : 32,
                      color: isActive ? '#000000' : '#888888',
                      transition: 'color 0.2s ease',
                      justifyContent: isCollapsed ? 'center' : 'flex-start',
                      mr: isCollapsed ? 0 : 1.5,
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  {!isCollapsed && (
                    <ListItemText
                      primary={item.label}
                      slotProps={{
                        primary: {
                          sx: {
                            fontSize: '0.85rem',
                            fontWeight: isActive ? 700 : 500,
                          },
                        },
                      }}
                    />
                  )}
                </ListItemButton>
              </Link>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );

  const drawerContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: mode === 'dark' ? '#050505' : '#ffffff',
        color: mode === 'dark' ? '#ffffff' : '#000000',
        transition: 'width 0.2s',
      }}
    >
      {/* Workspace Brand */}
      <Box
        sx={{
          p: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: isCollapsed ? 'center' : 'space-between',
        }}
      >
        {!isCollapsed && (
          <Typography
            variant="subtitle1"
            sx={{
              fontWeight: 800,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
              color: mode === 'dark' ? '#cccccc' : '#333333',
            }}
          >
            VibeCheck
          </Typography>
        )}
        <IconButton
          onClick={handleCollapseToggle}
          size="small"
          sx={{
            color: mode === 'dark' ? '#666666' : '#999999',
            display: { xs: 'none', md: 'flex' },
          }}
        >
          {isCollapsed ? (
            <IconChevronRight size={16} />
          ) : (
            <IconChevronLeft size={16} />
          )}
        </IconButton>
      </Box>

      {/* Navigation Links */}
      <Box sx={{ py: 1, flexGrow: 1, overflowY: 'auto' }}>
        {renderNavGroup('Workspace', NAVIGATION)}
      </Box>

      {/* Bottom User Card */}
      <Box sx={{ p: 2 }}>
        {!isCollapsed && (
          <Typography
            variant="caption"
            sx={{
              px: 1,
              pb: 1.5,
              display: 'block',
              fontWeight: 700,
              color: '#444444',
              textTransform: 'uppercase',
              letterSpacing: '0.1em',
              fontSize: '0.65rem',
            }}
          >
            Settings
          </Typography>
        )}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCollapsed ? 'center' : 'space-between',
            flexDirection: isCollapsed ? 'column' : 'row',
            gap: isCollapsed ? 2 : 0,
            p: isCollapsed ? 1 : 1.5,
            borderRadius: 3,
            backgroundColor: mode === 'dark' ? '#141414' : '#f5f5f5',
            border: `1px solid ${mode === 'dark' ? '#1f1f1f' : '#e0e0e0'}`,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              overflow: 'hidden',
            }}
          >
            <Avatar
              sx={{
                width: 32,
                height: 32,
                fontSize: '0.85rem',
                fontWeight: 800,
                backgroundColor: '#ff5722', // Orange tint from reference
                color: '#ffffff',
              }}
            >
              {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
            </Avatar>
            {!isCollapsed && (
              <Box sx={{ overflow: 'hidden' }}>
                <Typography
                  variant="caption"
                  noWrap
                  sx={{
                    fontWeight: 700,
                    display: 'block',
                    color: mode === 'dark' ? '#ffffff' : '#000000',
                  }}
                >
                  {user?.name || 'Admin User'}
                </Typography>
                <Typography
                  variant="caption"
                  noWrap
                  sx={{
                    color: '#ff9800',
                    display: 'block',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                  }}
                >
                  PRO ACCOUNT
                </Typography>
              </Box>
            )}
          </Box>

          <Box
            sx={{
              display: 'flex',
              flexDirection: isCollapsed ? 'column' : 'row',
              gap: 0.5,
            }}
          >
            <Tooltip title="Toggle Theme">
              <IconButton
                size="small"
                onClick={toggleTheme}
                sx={{
                  color: mode === 'dark' ? '#666666' : '#999999',
                  '&:hover': { color: mode === 'dark' ? '#ffffff' : '#000000' },
                }}
              >
                {mode === 'dark' ? (
                  <IconSun size={16} />
                ) : (
                  <IconMoon size={16} />
                )}
              </IconButton>
            </Tooltip>
            <Tooltip title="Sign Out">
              <IconButton
                size="small"
                onClick={logout}
                sx={{
                  color: mode === 'dark' ? '#666666' : '#999999',
                  '&:hover': { color: mode === 'dark' ? '#ffffff' : '#000000' },
                }}
              >
                <IconLogout size={16} />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  const currentDrawerWidth = isCollapsed
    ? COLLAPSED_DRAWER_WIDTH
    : DRAWER_WIDTH;

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: mode === 'dark' ? '#050505' : '#ffffff',
      }}
    >
      {/* Mobile App Bar only */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          display: { md: 'none' },
          backgroundColor: mode === 'dark' ? '#050505' : '#ffffff',
          borderBottom: `1px solid ${mode === 'dark' ? '#1f1f1f' : '#e0e0e0'}`,
          color: mode === 'dark' ? '#ffffff' : '#000000',
        }}
      >
        <Toolbar
          sx={{
            justifyContent: 'space-between',
            px: 2,
            minHeight: '56px !important',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IconButton
              color="inherit"
              edge="start"
              onClick={handleDrawerToggle}
            >
              <IconMenu2 size={20} />
            </IconButton>
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 700, letterSpacing: '0.1em' }}
            >
              VIBECHECK
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Navigation Drawer */}
      <Box
        component="nav"
        sx={{
          width: { md: currentDrawerWidth },
          flexShrink: { md: 0 },
          transition: 'width 0.2s',
        }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: DRAWER_WIDTH, // Mobile drawer is always full width when open
              backgroundColor: mode === 'dark' ? '#050505' : '#ffffff',
              borderRight: `1px solid ${mode === 'dark' ? '#1f1f1f' : '#e0e0e0'}`,
            },
          }}
        >
          {drawerContent}
        </Drawer>

        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: currentDrawerWidth,
              borderRight: `1px solid ${mode === 'dark' ? '#141414' : '#e0e0e0'}`,
              backgroundColor: mode === 'dark' ? '#050505' : '#ffffff',
              transition: 'width 0.2s',
              overflowX: 'hidden',
            },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      </Box>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 3, sm: 4, md: 5 },
          width: { md: `calc(100% - ${currentDrawerWidth}px)` },
          mt: { xs: '56px', md: 0 },
          minHeight: '100vh',
          backgroundColor: mode === 'dark' ? '#050505' : '#f8fafc',
          color: mode === 'dark' ? '#ffffff' : '#000000',
          transition: 'width 0.2s, margin 0.2s, background-color 0.2s',
        }}
      >
        <PageTransition>{children}</PageTransition>
      </Box>
    </Box>
  );
}
