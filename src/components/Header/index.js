import { useEffect, useState } from "react";
import { AppBar, Avatar, Box, Container, IconButton, Menu, MenuItem, Toolbar, Tooltip, Typography } from "@mui/material";
import { ExpandMore, ExpandLess } from "@mui/icons-material";
import NavLink from "../Common/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import { useEventSource } from "../../context/EventSource";

const api_url = process.env.REACT_APP_SERVER_URL;

const Header = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const eventData = useEventSource();
    const [currentTab, setCurrentTab] = useState(1);
    const [anchorElUser, setAnchorElUser] = useState(null);
    const [id, setId] = useState(null);
    const [avatar, setAvatar] = useState('/avatars/blank.svg');

    const handleOpenUserMenu = (event) => {
        setAnchorElUser(event.currentTarget);
    };

    const handleCloseUserMenu = () => {
        setAnchorElUser(null);
    };

    const handleSignOut = () => {
        localStorage.removeItem('token');
        window.location.href = '/signin';
    }

    const handleSettings = () => {
        handleCloseUserMenu();
        navigate('/settings');
    }

    useEffect(() => {
        switch (location.pathname) {
            case "/":
                setCurrentTab(1);
                break;
            case "/players":
            case "/players/details":
                setCurrentTab(2);
                break;
            case "/goalies":
            case "/goalies/details":
                setCurrentTab(3);
                break;
            case "/teams":
            case "/teams/details":
                setCurrentTab(4);
                break;
            case "/schedule":
            case "/schedule/details":
                setCurrentTab(5);
                break;
            case "/video":
            case "/video/details":
                setCurrentTab(6);
                break;
            case "/list":
            case "/list/events":
                setCurrentTab(7);
                break;
            case "/gamesheet":
                setCurrentTab(0);
            case "/settings":
                setCurrentTab(0);
                break;
            default:
                setCurrentTab(1);
        }
    }, [location]);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const decodedToken = jwtDecode(token);
            const id = decodedToken.id;
            setId(id);
        }
    }, []);

    const fetchUserData = async () => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.get(api_url + `users?id=${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const data = response.data;

            if (data.success) {
                const userData = data.data[0];

                if (userData['avatar_url'] !== "/avatars/blank.svg") {
                    setAvatar(userData['avatar_url']);
                }
            } else {
                console.log('error');
            }

        } catch (err) {
            console.log('error');
        }
    }

    useEffect(() => {
        if (id) {
            fetchUserData();
        }
    }, [id]);

    useEffect(() => {
        const data = JSON.parse(eventData);

        if (data?.type === 'user update') {
            fetchUserData();
        }
    }, [eventData]);

    return (
        <AppBar position="static" sx={{ backgroundColor: "white", boxShadow: "none", height: "72px" }}>
            <Container maxWidth="xl">
                <Toolbar sx={{ display: "flex", justifyContent: "space-between" }}>
                    <NavLink href="/">
                        <img src="/logo.png" style={{ maxHeight: "64px", width: "auto" }} alt="logo" />
                    </NavLink>
                    <Box sx={{ display: "flex" }}>
                        <NavLink href="/" active={currentTab === 1}>Live Dashboard</NavLink>
                        <NavLink href="/players" active={currentTab === 2}>Players</NavLink>
                        <NavLink href="/goalies" active={currentTab === 3}>Goalies</NavLink>
                        <NavLink href="/teams" active={currentTab === 4}>Teams</NavLink>
                        <NavLink href="/schedule" active={currentTab === 5}>Schedule</NavLink>
                        <NavLink href="/video" active={currentTab === 6}>Video Analytics</NavLink>
                        <NavLink href="/list" active={currentTab === 7}>Event Lists</NavLink>
                    </Box>
                    <Box sx={{ flexGrow: 0, display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
                        <NavLink href="/gamesheet">
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <img
                                    src='/assets/images/logo-gs.png'
                                    alt='logo-gs'
                                    style={{ width: '40px', height: 'auto' }}
                                />
                            </Box>
                        </NavLink>
                        <Tooltip title="Open menu">
                            <IconButton onClick={handleOpenUserMenu} sx={{ p: 0 }}>
                                <Avatar alt="user" src={api_url + 'uploads' + avatar} />
                                {/* { anchorElUser ? <ExpandLess /> : <ExpandMore /> } */}
                            </IconButton>
                        </Tooltip>
                        <Menu
                            sx={{ mt: '45px' }}
                            id="menu-appbar"
                            anchorEl={anchorElUser}
                            anchorOrigin={{
                                vertical: 'top',
                                horizontal: 'right',
                            }}
                            keepMounted
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'right',
                            }}
                            open={anchorElUser}
                            onClose={handleCloseUserMenu}
                        >
                            <MenuItem onClick={handleSettings}>
                                <Typography sx={{ textAlign: 'center' }}>Settings</Typography>
                            </MenuItem>
                            <MenuItem onClick={handleSignOut}>
                                <Typography sx={{ textAlign: 'center' }}>Sign out</Typography>
                            </MenuItem>
                        </Menu>
                    </Box>
                </Toolbar>
            </Container>
        </AppBar>
    )
};

export default Header;