import { Close, Edit, Visibility, VisibilityOff } from "@mui/icons-material";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, Grid2, IconButton, Input, InputAdornment, MenuItem, Select, Tooltip, Typography } from "@mui/material";
import { styled } from '@mui/material/styles';
import { useState } from "react";
import axios from 'axios';

const MiniIconButton = styled(IconButton)({
    position: 'absolute',
    backgroundColor: 'white',
    '&:hover': {
        backgroundColor: 'white',
    },
    left: '100%',
    top: 0,
    transform: 'translate(-50%,-50%)',
    boxShadow: '0 0.25rem 1rem 0.25rem rgba(0, 0, 0, 0.075)'
});

const Text = styled(Typography)({
    fontFamily: 'Roboto',
    fontWeight: '500',
    fontSize: '14px'
});

const api_url = process.env.REACT_APP_SERVER_URL;

const UserDialog = ({ open, handleClose, update }) => {
    const [avatar, setAvatar] = useState(null);
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [position, setPosition] = useState('player');
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState('normal');
    const [error, setError] = useState('');

    const [avatarPreview, setAvatarPreview] = useState(null);

    const addNewUser = async (userData) => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.post(api_url + `users/add`, userData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 201) {
                update();
            }
            
        } catch (err) {
            console.log(err);
        }
    }

    const handleAddUser = () => {
        let valid = true;
        if (avatar === null) {
            valid = false;
            setError('Avatar is required');
        } else if (userId === '') {
            valid = false;
            setError('User ID is required');
        } else if (password === '') {
            valid = false;
            setError('Password is required');
        } else if (firstName === '' || lastName === '') {
            valid = false;
            setError('Name is required');
        }

        if (valid) {
            const userData = new FormData();

            userData.append('avatar', avatar);
            userData.append('userId', userId);
            userData.append('password', password);
            userData.append('firstName', firstName);
            userData.append('lastName', lastName);
            userData.append('position', position);
            userData.append('role', role);

            addNewUser(userData);

            handleClear();
        }
    }

    const handleUploadAvatar = (e) => {
        const file = e.target.files[0];

        if (file) {
            setAvatar(file);
            setAvatarPreview(URL.createObjectURL(file));
            
            e.target.value = null;
        }
    }

    const handleRemoveAvatar = () => {
        setAvatar(null);
        setAvatarPreview(null);
    }

    const handleClear = () => {
        setAvatar(null);
        setUserId('');
        setPassword('');
        setFirstName('');
        setLastName('');
        setPosition('player');
        setRole('normal');
        setShowPassword([false]);
        setError('');

        setAvatarPreview(null);

        handleClose();
    }

    return (
        <Dialog
            open={open}
            onClose={handleClear}
            maxWidth='sm'
            fullWidth={true}
        >
            <DialogTitle sx={{ m: 0, p: 2, fontFamily: 'Roboto', fontWeight: '500' }} >Add New User</DialogTitle>
            <IconButton
                aria-label="close"
                onClick={handleClear}
                sx={(theme) => ({
                    position: 'absolute',
                    right: 8,
                    top: 8,
                    color: theme.palette.grey[500],
                })
                }
            >
                <Close />
            </IconButton>
            <DialogContent dividers sx={{ padding: '30px', display: 'flex', gap: '16px', flexDirection: 'column' }} >
                <Grid2 container spacing={4} sx={{ width: '100%' }}>
                    <Grid2 size={4}>
                        <Text>Avatar</Text>
                    </Grid2>
                    <Grid2 size={8}>
                        <Box
                            sx={{
                                backgroundImage: avatarPreview ? `url(${avatarPreview})` : 'url(/assets/images/blank.svg)',
                                borderRadius: '.475rem',
                                backgroundRepeat: 'no-repeat',
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                width: '100px',
                                height: '100px',
                                border: '3px solid white',
                                boxShadow: '0 0.25rem 1rem 0.25rem rgba(0, 0, 0, 0.075)',
                                position: 'relative'
                            }}
                        >
                            <input
                                accept="image/*"
                                style={{ display: 'none' }}
                                id="new-user-avatar-upload"
                                type="file"
                                onChange={handleUploadAvatar}
                            />
                            <Tooltip title="Change Avatar" placement="top" arrow>
                                <MiniIconButton
                                    aria-label="image edit"
                                    size="small"
                                    onClick={() => document.getElementById('new-user-avatar-upload').click()}
                                >
                                    <Edit fontSize="inherit" />
                                </MiniIconButton>
                            </Tooltip>

                            <Tooltip title="Remove Avatar" placement="top" arrow>
                                <MiniIconButton
                                    aria-label="image remove"
                                    size="small"
                                    sx={{ top: '100%' }}
                                    onClick={handleRemoveAvatar}
                                >
                                    <Close fontSize="inherit" />
                                </MiniIconButton>
                            </Tooltip>
                        </Box>
                        <Text sx={{ marginTop: '.6rem', color: 'gray', fontSize: '14px', fontFamily: 'Roboto', fontWeight: '300' }}>
                            Allowed file types: png, jpg, jpeg, ...
                        </Text>
                    </Grid2>
                </Grid2>
                <Grid2 container spacing={4} sx={{ width: '100%' }}>
                    <Grid2 size={4}>
                        <Text>User ID</Text>
                    </Grid2>
                    <Grid2 size={8}>
                        <Input
                            fullWidth
                            placeholder="e.g. john_doe"
                            value={userId}
                            onChange={(e) => { setUserId(e.target.value) }}
                        />
                    </Grid2>
                </Grid2>
                <Grid2 container spacing={4} sx={{ width: '100%' }}>
                    <Grid2 size={4}>
                        <Text>Password</Text>
                    </Grid2>
                    <Grid2 size={8}>
                        <Input
                            fullWidth
                            placeholder="New Password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => { setPassword(e.target.value); }}
                            endAdornment={
                                <InputAdornment position="end">
                                    <IconButton
                                        size="small"
                                        aria-label={
                                            showPassword ? 'hide the password' : 'display the password'
                                        }
                                        onClick={() => setShowPassword((show) => !show)}
                                        // onMouseDown={handleMouseDownPassword}
                                        // onMouseUp={handleMouseUpPassword}
                                        edge="end"
                                    >
                                        {showPassword ? <VisibilityOff fontSize="inherit" /> : <Visibility fontSize="inherit" />}
                                    </IconButton>
                                </InputAdornment>
                            }
                        />
                    </Grid2>
                </Grid2>
                <Grid2 container spacing={4} sx={{ width: '100%' }}>
                    <Grid2 size={4}>
                        <Text>Full Name</Text>
                    </Grid2>
                    <Grid2 size={8}>
                        <Box sx={{ display: 'flex', gap: '16px', justifyContent: 'space-between' }}>
                            <Input
                                placeholder="First Name"
                                fullWidth
                                value={firstName}
                                onChange={(e) => { setFirstName(e.target.value) }}
                            />
                            <Input
                                placeholder="Last Name"
                                fullWidth
                                value={lastName}
                                onChange={(e) => { setLastName(e.target.value) }}
                            />
                        </Box>
                    </Grid2>
                </Grid2>
                <Grid2 container spacing={4} sx={{ width: '100%' }}>
                    <Grid2 size={4}>
                        <Text>Position</Text>
                    </Grid2>
                    <Grid2 size={8}>
                        <FormControl variant="standard" fullWidth>
                            <Select
                                value={position}
                                onChange={(e) => { setPosition(e.target.value) }}
                            >
                                <MenuItem value="coach">Coach</MenuItem>
                                <MenuItem value="goalie coach">Goalie Coach</MenuItem>
                                <MenuItem value="player">Player</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid2>
                </Grid2>
                <Grid2 container spacing={4} sx={{ width: '100%' }}>
                    <Grid2 size={4}>
                        <Text>Role</Text>
                    </Grid2>
                    <Grid2 size={8}>
                        <FormControl variant="standard" fullWidth>
                            <Select
                                value={role}
                                onChange={(e) => { setRole(e.target.value) }}
                            >
                                <MenuItem value="admin">Admin User</MenuItem>
                                <MenuItem value="normal">Normal User</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid2>
                </Grid2>
                <Grid2 container spacing={4} sx={{ width: '100%' }}>
                    <Grid2 size={4}></Grid2>
                    <Grid2 size={8}>
                        <Text sx={{ color: '#FF0100' }}>{error}</Text>
                    </Grid2>
                </Grid2>
            </DialogContent>
            < DialogActions >
                <Button autoFocus onClick={handleAddUser} variant='outlined'>
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    )
}

export default UserDialog;