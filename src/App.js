import React, { createContext, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Hero from './components/Hero';
import routes from './routes';
import { Container } from '@mui/material';
import SignIn from './pages/SignIn';
import ProtectedRoute from './components/Common/ProtectedRoute';
import useTokenExpiration from './hooks/useTokenExpiration';
import { EventSourceProvider } from './context/EventSource';
import { SnackbarProvider, MaterialDesignContent } from 'notistack';
import { styled } from '@mui/material/styles';

const StyledMaterialDesignContent = styled(MaterialDesignContent)(() => ({
    fontFamily: 'Roboto',
    '&.notistack-MuiContent-success': {
        backgroundColor: '#2196F3',
    },
    '&.notistack-MuiContent-error': {
        backgroundColor: '#970C0C',
    },
}));

export const DataContext = createContext();

function App() {
    useTokenExpiration();

    const [update, setUpdate] = useState(false); 

    const refreshUpdate = () => {
        setUpdate(prev => !prev);
    }

    const location = useLocation();
    const isSignIn = location.pathname === '/signin';
    const isSettings = location.pathname === '/settings';

    const getRoutes = (allRoutes) =>
        allRoutes.map((route) => {
            return <Route exact path={route.route} element={<ProtectedRoute>{route.component}</ProtectedRoute>} key={route.key} />;
        });

    return (
        <SnackbarProvider
            Components={{
                success: StyledMaterialDesignContent,
                error: StyledMaterialDesignContent,
            }}
            maxSnack={3}
        >
            <DataContext.Provider value={{ update, refreshUpdate }}>
                <EventSourceProvider>
                    {!isSignIn && <Header />}
                    {!isSignIn && !isSettings && <Hero />}
                    <Container
                        maxWidth={isSignIn ? false : 'xl'}
                        sx={isSignIn ? { padding: '0 !important' } : isSettings ? { paddingTop: '1px', paddingBottom: '1px' } : { padding: '80px 50px' }}
                    >
                        <Routes>
                            <Route path="/signin" element={<SignIn />} />
                            {getRoutes(routes)}
                        </Routes>
                    </Container>
                    {!isSignIn && <Footer />}
                </EventSourceProvider>
            </DataContext.Provider>
        </SnackbarProvider>
    );
}

export default App;
