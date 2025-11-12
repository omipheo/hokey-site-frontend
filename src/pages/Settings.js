import { Add, Badge, Close, DeleteOutline, Edit, EditOutlined, ListAltOutlined, ManageAccounts, MoreHoriz, TrendingUpOutlined, Visibility, VisibilityOff } from "@mui/icons-material";
import { Avatar, Box, Button, Card, CardActions, CardContent, Divider, FormControl, Grid, Grid2, IconButton, Input, InputAdornment, Menu, MenuItem, Paper, Select, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Tabs, TextField, Tooltip, Typography } from "@mui/material";
import PropTypes from 'prop-types';
import { useEffect, useState } from "react";
import { styled } from '@mui/material/styles';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import bcrypt from 'bcryptjs';
import UserDialog from "../components/Common/UserDialog";
import { convertToCanadaTime } from "../utils/dateUtils";

function TabPanel(props) {
    const { children, value, index, title, show, handleSaveChange, changed, ...other } = props;

    return (
        <Box
            role="tabpanel"
            hidden={value !== index}
            id={`vertical-tabpanel-${index}`}
            aria-labelledby={`vertical-tab-${index}`}
            {...other}
            sx={{ width: '100%', padding: '30px' }}
        >
            <Card
                sx={{
                    boxShadow: '0px 1px 2px 0px #1018280F, 0px 1px 3px 0px #1018281A',
                    borderRadius: '6px',
                }}
            >
                <div
                    style={{
                        backgroundColor: 'white',
                        fontSize: '18px',
                        fontFamily: 'Roboto',
                        fontWeight: '500',
                        padding: '20px',
                        display: 'flex',
                        alignItems: 'center',
                    }}
                >
                    {title}
                </div>
                <Divider />
                <CardContent
                    sx={{
                        backgroundColor: 'white',
                        padding: '24px',
                        minHeight: '400px',
                    }}
                >
                    {children}
                </CardContent>
                {show && <>
                    <Divider />
                    <CardActions sx={{ display: 'flex', flexDirection: 'row-reverse', padding: '20px', gap: '16px', alignItems: 'center' }}>
                        <Button variant="contained" onClick={handleSaveChange} disabled={!changed}>Save Changes</Button>
                    </CardActions>
                </>}
            </Card>
        </Box>
    );
}

TabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.number.isRequired,
    value: PropTypes.number.isRequired,
};

const NewTab = styled(Tab)({
    fontFamily: 'Roboto',
    justifyContent: 'start',
    minWidth: '200px',
});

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
    fontSize: '16px'
});

const CustomInput = styled(Input)(({ theme }) => ({
    '& .MuiInputBase-root': {
        borderRadius: '.625rem',
        fontFamily: 'Roboto',
        fontSize: '15px',
    },
    '& .MuiInputBase-input': {
        padding: '12px 14px'
    },
    // Removes default border on focus
    '& .MuiOutlinedInput-notchedOutline': {
        border: 'none',
    },
}));

const api_url = process.env.REACT_APP_SERVER_URL;

const Settings = () => {
    const [role, setRole] = useState('');
    const [id, setId] = useState(null);
    const [value, setValue] = useState(0);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [avatar, setAvatar] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [oldAvatar, setOldAvatar] = useState(null);
    const [position, setPosition] = useState('player');
    const [userId, setUserId] = useState('');
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [hashPassword, setHashPassword] = useState('');
    const [error, setError] = useState('');
    const [changed, setChanged] = useState(false);
    const [users, setUsers] = useState([]);
    const [logs, setLogs] = useState([]);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [open, setOpen] = useState(false);

    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const handleClickShowNewPassword = () => setShowNewPassword((show) => !show);
    const handleClickShowConfirmPassword = () => setShowConfirmPassword((show) => !show);

    const handleMouseDownPassword = (event) => {
        event.preventDefault();
    };

    const handleMouseUpPassword = (event) => {
        event.preventDefault();
    };

    const handleUploadAvatar = (e) => {
        const file = e.target.files[0];

        if (file) {
            setAvatar(file);
            setAvatarPreview(URL.createObjectURL(file));

            e.target.value = null;
            setChanged(true);
        }
    }

    const handleRemoveAvatar = () => {
        setAvatar(null);
        setAvatarPreview(null);
        setOldAvatar(null);
        setChanged(true);
    }

    const handlePositionChange = (e) => {
        setPosition(e.target.value);
        setChanged(true);
    }

    const handleUserIdChange = (e) => {
        setUserId(e.target.value);
        setChanged(true);
    }

    const handleFirstNameChange = (e) => {
        setFirstName(e.target.value);
        setChanged(true);
    }

    const handleLastNameChange = (e) => {
        setLastName(e.target.value);
        setChanged(true);
    }

    const handleSaveChange = async () => {
        let valid = true;

        const isMatch = await bcrypt.compare(newPassword, hashPassword);

        if (avatar === null && oldAvatar === null) {
            valid = false;
            setError('Avatar is required.');
        } else if (userId === '') {
            valid = false;
            setError('User Id is required.');
        } else if (newPassword !== confirmPassword) {
            valid = false;
            setError('Input password correctly.');
        } else if (isMatch) {
            valid = false;
            setError('New password is the same as current password.');
        } else if (firstName === '' || lastName === '') {
            valid = false;
            setError('Input correct name.');
        }

        if (valid) {
            const userData = new FormData();
            userData.append('id', id);
            userData.append('userId', userId);
            userData.append('firstName', firstName);
            userData.append('lastName', lastName);
            userData.append('position', position);
            userData.append('password', newPassword);
            userData.append('hashPassword', hashPassword);
            userData.append('avatarUrl', oldAvatar);

            if (avatar) {
                userData.append('avatar', avatar);
            }

            updateUserProfile(userData);
        }
    }

    const updateUserProfile = async (userData) => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.post(api_url + `users/update`, userData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 201) {
                fetchUserData();

                setChanged(false);
                setNewPassword('');
                setConfirmPassword('');
            }

        } catch (err) {
            console.log(err);
        }
    }

    const fetchUserData = async () => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.get(api_url + `users`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const data = response.data;

            if (data.success) {
                setUsers(data.data);
                const userData = data.data.filter(item => item['user_id'] === id)[0];

                if (userData['avatar_url'] !== "/avatars/blank.svg") {
                    setAvatarPreview(api_url + 'uploads' + userData['avatar_url']);
                    setOldAvatar(userData['avatar_url']);
                }

                setUserId(userData['user_name']);
                setHashPassword(userData['password_hash']);
                setFirstName(userData['first_name']);
                setLastName(userData['last_name']);
                setPosition(userData['position']);
            } else {
                console.log('error');
            }

        } catch (err) {
            console.log('error');
        }
    }

    const fetchLogsData = async () => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.get(api_url + `users/logs`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 200) {
                setLogs(response.data);
            }
        } catch (err) {
            console.log(err);
        }
    }

    const handleDelete = async (userId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.delete(api_url + `users/${userId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            const data = response.data;

            if (data.success) {
                fetchUserData();
            } else {
                console.log('error');
            }

        } catch (err) {
            console.log('error');
        }
    }

    const handleClose = () => {
        setOpen(false);
    }

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            const decodedToken = jwtDecode(token);
            const id = decodedToken.id;
            const role = decodedToken.role;
            setId(id);
            setRole(role);
        }

        fetchLogsData();
    }, []);

    useEffect(() => {
        if (id) {
            fetchUserData();
        }
    }, [id]);

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const paginatedLogs = logs.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

    return (
        <Box
            sx={{ flexGrow: 1, display: 'flex', minHeight: '720px', padding: '20px' }}
        >
            <Tabs
                orientation="vertical"
                value={value}
                onChange={handleChange}
                sx={{ borderRight: 1, borderColor: 'divider' }}
            >
                <NewTab
                    id="profile-tab"
                    aria-controls="profile-tabpanel"
                    label="Profile"
                    iconPosition="start"
                    icon={<Badge />}
                />
                {(role === 'admin' || role === 'super') && <NewTab
                    id="user-tab"
                    aria-controls="user-tabpanel"
                    label="user"
                    iconPosition="start"
                    icon={<ManageAccounts />}
                />}
                {role === 'super' && <NewTab
                    id="log-tab"
                    aria-controls="log-tabpanel"
                    label="logs"
                    iconPosition="start"
                    icon={<ListAltOutlined />}
                />}
            </Tabs>
            <TabPanel value={value} title="Profile" index={0} show={true} handleSaveChange={handleSaveChange} changed={changed}>
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '32px',
                    padding: '12px'
                }}>
                    <Grid2 container spacing={4} sx={{ width: '100%' }}>
                        <Grid2 size={3}>
                            <Text>Avatar</Text>
                        </Grid2>
                        <Grid2 size={9}>
                            <Box
                                sx={{
                                    backgroundImage: avatarPreview ? `url(${avatarPreview})` : 'url(/assets/images/blank.svg)',
                                    borderRadius: '.475rem',
                                    backgroundRepeat: 'no-repeat',
                                    backgroundSize: 'cover',
                                    backgroundPosition: 'center',
                                    width: '125px',
                                    height: '125px',
                                    border: '3px solid white',
                                    boxShadow: '0 0.25rem 1rem 0.25rem rgba(0, 0, 0, 0.075)',
                                    position: 'relative'
                                }}
                            >
                                <input
                                    accept="image/*"
                                    style={{ display: 'none' }}
                                    id="avatar-upload"
                                    type="file"
                                    onChange={handleUploadAvatar}
                                />
                                <Tooltip title="Change Avatar" placement="top" arrow>
                                    <MiniIconButton
                                        aria-label="image edit"
                                        size="small"
                                        onClick={() => document.getElementById('avatar-upload').click()}
                                    >
                                        <EditOutlined fontSize="inherit" />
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
                            <Text sx={{ marginTop: '.6rem', color: 'gray', fontSize: '14px', fontFamily: 'Roboto' }}>
                                Allowed file types: png, jpg, jpeg, ...
                            </Text>
                        </Grid2>
                    </Grid2>
                    <Grid2 container spacing={4} sx={{ width: '100%' }}>
                        <Grid2 size={3}>
                            <Text>User ID</Text>
                        </Grid2>
                        <Grid2 size={9}>
                            <CustomInput fullWidth placeholder="e.g. john_doe" value={userId} onChange={handleUserIdChange} />
                        </Grid2>
                    </Grid2>
                    <Grid2 container spacing={4} sx={{ width: '100%' }}>
                        <Grid2 size={3}>
                            <Text>Password</Text>
                        </Grid2>
                        <Grid2 size={9}>
                            <Box sx={{ display: 'flex', gap: '16px', justifyContent: 'space-between' }}>
                                <CustomInput
                                    fullWidth
                                    placeholder="New Password"
                                    type={showNewPassword ? "text" : "password"}
                                    value={newPassword}
                                    onChange={(e) => { setNewPassword(e.target.value); setChanged(true); }}
                                    endAdornment={
                                        <InputAdornment position="end" sx={{ marginRight: '16px' }}>
                                            <IconButton
                                                aria-label={
                                                    showNewPassword ? 'hide the password' : 'display the password'
                                                }
                                                onClick={handleClickShowNewPassword}
                                                onMouseDown={handleMouseDownPassword}
                                                onMouseUp={handleMouseUpPassword}
                                                edge="end"
                                            >
                                                {showNewPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    }
                                />
                                <CustomInput
                                    fullWidth
                                    placeholder="Confirm Password"
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => { setConfirmPassword(e.target.value); setChanged(true); }}
                                    endAdornment={
                                        <InputAdornment position="end" sx={{ marginRight: '16px' }}>
                                            <IconButton
                                                aria-label={
                                                    showConfirmPassword ? 'hide the password' : 'display the password'
                                                }
                                                onClick={handleClickShowConfirmPassword}
                                                onMouseDown={handleMouseDownPassword}
                                                onMouseUp={handleMouseUpPassword}
                                                edge="end"
                                            >
                                                {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                                            </IconButton>
                                        </InputAdornment>
                                    }
                                />
                            </Box>
                        </Grid2>
                    </Grid2>
                    <Grid2 container spacing={4} sx={{ width: '100%' }}>
                        <Grid2 size={3}>
                            <Text>Full Name</Text>
                        </Grid2>
                        <Grid2 size={9}>
                            <Box sx={{ display: 'flex', gap: '16px', justifyContent: 'space-between' }}>
                                <CustomInput
                                    placeholder="First Name"
                                    fullWidth
                                    value={firstName}
                                    onChange={handleFirstNameChange}
                                />
                                <CustomInput
                                    placeholder="Last Name"
                                    fullWidth
                                    value={lastName}
                                    onChange={handleLastNameChange}
                                />
                            </Box>
                        </Grid2>
                    </Grid2>
                    <Grid2 container spacing={4} sx={{ width: '100%' }}>
                        <Grid2 size={3}>
                            <Text>Position</Text>
                        </Grid2>
                        <Grid2 size={9}>
                            <FormControl variant="standard" fullWidth>
                                <Select
                                    value={position}
                                    onChange={handlePositionChange}
                                >
                                    {(role === 'super' || role === 'admin') && <MenuItem value="coach">Coach</MenuItem>}
                                    {(role === 'super' || role === 'admin') && <MenuItem value="goalie coach">Goalie Coach</MenuItem>}
                                    <MenuItem value="player">Player</MenuItem>
                                    {role === 'super' && <MenuItem value="super admin">Super Admin</MenuItem>}
                                </Select>
                            </FormControl>
                        </Grid2>
                    </Grid2>
                    <Grid2 container spacing={4} sx={{ width: '100%' }}>
                        <Grid2 size={3}></Grid2>
                        <Grid2 size={9}>
                            <Text sx={{ color: '#FF0100' }}>{error}</Text>
                        </Grid2>
                    </Grid2>
                </Box>
            </TabPanel>
            <TabPanel value={value} title="User" index={1}>
                <Box sx={{ display: 'flex', flexDirection: 'row-reverse' }}>
                    <IconButton onClick={() => setOpen(true)}>
                        <Add />
                    </IconButton>
                </Box>
                <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>#</TableCell>
                                <TableCell>Avatar</TableCell>
                                <TableCell>User ID</TableCell>
                                <TableCell>First Name</TableCell>
                                <TableCell>Last Name</TableCell>
                                <TableCell>Position</TableCell>
                                <TableCell>Role</TableCell>
                                <TableCell>Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {users.filter(user => user['role'] !== 'super').length === 0 &&
                                <TableRow>
                                    <TableCell colSpan={8} sx={{ textAlign: 'center' }}>
                                        There is no data in the user list.
                                    </TableCell>
                                </TableRow>
                            }
                            {users.filter(user => user['role'] !== 'super').map((row, rowIndex) => (
                                <TableRow>
                                    <TableCell>{rowIndex + 1}</TableCell>
                                    <TableCell>
                                        <Avatar src={api_url + 'uploads' + row['avatar_url']} />
                                    </TableCell>
                                    <TableCell>{row['user_name']}</TableCell>
                                    <TableCell>{row['first_name']}</TableCell>
                                    <TableCell>{row['last_name']}</TableCell>
                                    <TableCell>{row['position']}</TableCell>
                                    <TableCell>{row['role']}</TableCell>
                                    <TableCell>
                                        <IconButton onClick={() => handleDelete(row['user_id'])}>
                                            <DeleteOutline sx={{ color: '#F0001B' }} />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>

                <UserDialog open={open} handleClose={handleClose} update={fetchUserData} />
            </TabPanel>
            <TabPanel value={value} title="Logs" index={2}>
                <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>#</TableCell>
                                <TableCell>Avatar</TableCell>
                                <TableCell>First Name</TableCell>
                                <TableCell>Last Name</TableCell>
                                <TableCell>IP Address</TableCell>
                                <TableCell>Datetime</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paginatedLogs.length === 0 &&
                                <TableRow>
                                    <TableCell colSpan={6} sx={{ textAlign: 'center' }}>
                                        There is no data in the log list.
                                    </TableCell>
                                </TableRow>
                            }
                            {paginatedLogs.map((row, rowIndex) => (
                                <TableRow>
                                    <TableCell>{rowIndex + 1}</TableCell>
                                    <TableCell>
                                        <Avatar src={api_url + 'uploads' + row['avatar_url']} />
                                    </TableCell>
                                    <TableCell>{row['first_name']}</TableCell>
                                    <TableCell>{row['last_name']}</TableCell>
                                    <TableCell>{row['ip_address']}</TableCell>
                                    <TableCell>{convertToCanadaTime(row['datetime'])}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <TablePagination
                        rowsPerPageOptions={[5, 10, 25]}
                        component="div"
                        count={logs.length}
                        rowsPerPage={rowsPerPage}
                        page={page}
                        onPageChange={handleChangePage}
                        onRowsPerPageChange={handleChangeRowsPerPage}
                    />
                </TableContainer>
            </TabPanel>
        </Box>
    );
};

export default Settings;