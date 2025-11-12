import React from 'react';
import { Box, Container, Typography, Link } from '@mui/material';
import { styled } from '@mui/system';
import { NavLink } from 'react-router-dom';

const FootBar = styled(Container)({
    display: 'flex',
    justifyContent: 'space-between',
    flexDirection: 'row'
});

const FootLink = styled(Typography)({
    fontFamily: 'Roboto',
    fontWeight: '500',
    fontSize: '16px',
    lineHeight: '24px',
    color: '#07080A',
    textTransform: 'uppercase'
});

const Divider = styled(Box)({
    width: '1px',
    height: '28px',
    backgroundColor: '#D4D4D4'
})

const Footer = () => {
    return (
        <Box
            component='footer'
        >
            <Box sx={{ backgroundColor: 'white' }}>
                <FootBar maxWidth='xl'>
                    <Box sx={{ display: 'flex', gap: '40px', alignItems: 'center' }}>
                        <NavLink to='/'>
                            <img src='/logo.png' style={{ maxHeight: '64px', width: 'auto' }} alt='logo' />
                        </NavLink>
                        <Box sx={{ dispaly: 'flex', gap: '4px', flexDirection: 'column' }}>
                            <Box sx={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                <NavLink to='/' style={{ textDecoration: 'none' }}>
                                    <FootLink variant='p'>
                                        Live Dashboard
                                    </FootLink>
                                </NavLink>
                                <Divider />
                                <NavLink to='/players' style={{ textDecoration: 'none' }}>
                                    <FootLink variant='p'>
                                        Players
                                    </FootLink>
                                </NavLink>
                                <Divider />
                                <NavLink to='/goalies' style={{ textDecoration: 'none' }}>
                                    <FootLink variant='p'>
                                        Goalies
                                    </FootLink>
                                </NavLink>
                                <Divider />
                                <NavLink to='/teams' style={{ textDecoration: 'none' }}>
                                    <FootLink variant='p'>
                                        Teams
                                    </FootLink>
                                </NavLink>
                                <Divider />
                                <NavLink to='/schedule' style={{ textDecoration: 'none' }}>
                                    <FootLink variant='p'>
                                        Schedule
                                    </FootLink>
                                </NavLink>
                                <Divider />
                                <NavLink to='/video' style={{ textDecoration: 'none' }}>
                                    <FootLink variant='p'>
                                        Video Analytics
                                    </FootLink>
                                </NavLink>
                                <Divider />
                                <NavLink to='/list' style={{ textDecoration: 'none' }}>
                                    <FootLink variant='p'>
                                        Event Lists
                                    </FootLink>
                                </NavLink>
                            </Box>
                            <Typography variant='body1' sx={{ fontFamily: 'Roboto', fontSize: '16px', lineHeight: '24px', color: '#D4D4D4' }}>
                                © {new Date().getFullYear()} BurlingtonEagles. All rights reserved.
                            </Typography>
                        </Box>
                    </Box>
                    <img src='/assets/images/logo1.png' alt='hockey-logo' />
                </FootBar>
            </Box>
            <Container maxWidth='xl' sx={{ padding: '12px 50px' }}>
                <Box sx={{ display: 'flex', flexDirection: 'row-reverse' }}>
                    <Box sx={{ display: 'flex', gap: '20px' }}>
                        <NavLink to='/terms' style={{ textDecoration: 'none' }}>
                            <FootLink variant='p'>
                                Terms
                            </FootLink>
                        </NavLink>
                        <Divider />
                        <NavLink to='/privacy' style={{ textDecoration: 'none' }}>
                            <FootLink variant='p'>
                                Privacy Policy
                            </FootLink>
                        </NavLink>
                        <Divider />
                        <NavLink to='/cookies' style={{ textDecoration: 'none' }}>
                            <FootLink variant='p'>
                                Cookies
                            </FootLink>
                        </NavLink>
                    </Box>
                </Box>
            </Container>
        </Box>
    );
};

export default Footer;
