import { Box, Button, Input, InputAdornment, TextField, Typography } from '@mui/material';
import { AlternateEmail, Password } from '@mui/icons-material';
import { styled } from '@mui/system';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useState } from 'react';
import { jwtDecode } from 'jwt-decode';

const Left = styled(Box)({
    backgroundImage: 'url("/assets/images/bg-0.jfif")',
    backgroundSize: 'cover',
    width: '50%',
    height: '100vh',
    backgroundPosition: 'calc(20%)',
    '&::before': {
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        width: '50%',
        height: '100%',
        backgroundColor: '#000000AF', // The overlay color
        zIndex: 1,
    },
});

const SignInForm = styled(Box)({
    margin: 'auto',
    // marginTop: '300px',
    padding: '40px',
    backgroundColor: 'white',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    gap: '40px',
    width: '50%'
});

const api_url = process.env.REACT_APP_SERVER_URL;

const SignIn = () => {
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(false);
    const navigate = useNavigate();

    const handleSignIn = async () => {
        try {
            const response = await axios.post(api_url + 'signin', { userId, password });
            const token = response.data.token;
            const decodedToken = jwtDecode(token);
            const expirationTime = new Date(decodedToken.exp * 1000);

            localStorage.setItem('token', token);
            localStorage.setItem('expirationTime', expirationTime);

            navigate('/');
        } catch (err) {
            console.log(err);
            setError(true);
        }
    }

    return (
        <Box sx={{ display: 'flex' }}>
            <Left />
            <Box sx={{ width: '50%', height: '100vh', display: 'flex', justifyContent: 'space-around' }}>
                <SignInForm>
                    <Box>
                        <Typography variant='h1' sx={{ fontFamily: 'Roboto', fontWeight: '500', fontSize: '28px' }}>Sign In</Typography>
                        <br />
                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontSize: '16px', color: 'gray' }}>Welcome! Please sign in to continue.</Typography>
                        {error && <Typography color="error">Invalid User Id or Password</Typography>}
                    </Box>
                    <Input
                        id='userId'
                        placeholder='User Id'
                        value={userId}
                        onChange={(e) => setUserId(e.target.value)}
                        startAdornment={
                            <InputAdornment position='start'>
                                <AlternateEmail />
                            </InputAdornment>
                        }
                    />
                    <Input
                        id='password'
                        placeholder='Password'
                        type='password'
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        startAdornment={
                            <InputAdornment position='start'>
                                <Password />
                            </InputAdornment>
                        }
                    />
                    <Button variant='contained' onClick={handleSignIn}>Sign In</Button>
                </SignInForm>
            </Box>
        </Box>
    );
};

export default SignIn;