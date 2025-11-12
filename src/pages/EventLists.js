import React, { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, IconButton, Typography, Box, Menu, MenuItem, Dialog, DialogTitle, DialogContent, Button, DialogActions, ToggleButtonGroup, ToggleButton, Grid2, TextField, Tabs, Tab, Tooltip, List } from '@mui/material';
import { styled } from '@mui/material/styles';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import CustomSelectComponent from '../components/Common/Select';
import { useNavigate } from 'react-router-dom';
import { Add, AnalyticsOutlined, ArrowForward, DeleteOutline, DeleteOutlined, Edit, EditOutlined, ListOutlined } from '@mui/icons-material';
import AddButton from '../components/Common/Button';
import { useSnackbar } from 'notistack';

const StyledTableHead = styled(TableHead)(({ theme }) => ({
    '& .MuiTableCell-head': {
        backgroundColor: 'white',
        borderBottom: '1px solid #D4D4D4',
        fontFamily: 'Roboto, sans-serif',
        fontWeight: '500',
        fontSize: '16px',
        lineHeight: '24px',
        '&:first-of-type': {
            borderTopLeftRadius: '4px',
        },
        '&:last-of-type': {
            borderTopRightRadius: '4px',
        },
    },
}));

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    borderBottom: '1px solid #D4D4D4',
    fontFamily: 'Roboto, sans-serif',
    fontSize: '16px',
    lineHeight: '24px',
    padding: '8px 16px',
}));

const StyledTableRow = styled(TableRow)(({ theme, index }) => ({
    backgroundColor: index % 2 === 0 ? '#F5F5F5' : 'white',
}));

const column = ['#', 'Event Name', 'Events Count', 'Actions'];
const api_url = process.env.REACT_APP_SERVER_URL;

const EventLists = () => {
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const [data, setData] = useState([]);
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('');
    const [userId, setUserId] = useState(null);
    const [listId, setListId] = useState(null);
    const [type, setType] = useState('add');

    const fetchData = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(api_url + `lists?userId=${userId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 200) {
                setData(response.data);
                console.log(response.data);
            }
        } catch (err) {
            console.log(err);
        }
    }

    const handleDetails = (e, row) => {
        navigate('/list/events', { state: { listId: row['list_id'] } });
    }

    const handleClickOpen = () => {
        setOpen(true);
        setType('add');
    }

    const handleEdit = (e, row) => {
        setListId(row['list_id']);
        setName(row['list_name']);
        setOpen(true);
        setType('update');
    }

    const handleDelete = async (listId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.delete(api_url + `lists/${listId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 201) {
                await fetchData();

                enqueueSnackbar('List Removed Successfully!', { variant: 'success' });
            }
        } catch (err) {
            enqueueSnackbar('Error Removing New List', { variant: 'error' });
        }
    }

    const handleClose = () => {
        setName('');

        setOpen(false);
    }

    const addList = async (listData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(api_url + 'lists/add', listData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                await fetchData();

                enqueueSnackbar('New List Inserted Successfully!', { variant: 'success' });
            }
        } catch (err) {
            enqueueSnackbar('Error Inserting New List', { variant: 'error' });
        }
    }

    const updateList = async (listData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(api_url + 'lists/update', listData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                await fetchData();

                enqueueSnackbar('List Updated Successfully!', { variant: 'success' });
            }
        } catch (err) {
            enqueueSnackbar('Error Updating List', { variant: 'error' });
        }
    }

    const handleSaveList = () => {
        let valid = true;

        if (userId === null) {
            valid = false;
        } else if (name === '') {
            valid = false;
        }

        if (type === 'update' && listId === null) {
            valid = false;
        }

        if (valid) {
            const listData = {
                listId: listId,
                userId: userId,
                name: name
            };

            if (type === 'add') {
                addList(listData);
            } else if (type === 'update') {
                updateList(listData);
            }

            handleClose();
        }
    }

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (token) {
            const decodedToken = jwtDecode(token);
            const userId = decodedToken.id;
            setUserId(userId);
        }
    }, []);

    useEffect(() => {
        if (userId) {
            fetchData();
        }
    }, [userId])

    return (
        <Box sx={{ minHeight: '250px' }}>
            <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center', marginBottom: '24px' }}>
                <AddButton onClick={handleClickOpen}>
                    <Add sx={{ marginRight: '8px' }} />
                    Add an event list
                </AddButton>
            </Box>

            <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
                <Table>
                    <StyledTableHead>
                        <TableRow>
                            {column.map((column, index) => (
                                <StyledTableCell key={index} sx={{ padding: '16px 16px' }}>{column}</StyledTableCell>
                            ))}
                        </TableRow>
                    </StyledTableHead>
                    <TableBody>
                        {data.length === 0 &&
                            <StyledTableRow index={0}>
                                <StyledTableCell colSpan={4} style={{ textAlign: 'center', padding: '16px 16px' }}>There is no data in the list</StyledTableCell>
                            </StyledTableRow>
                        }
                        {data.map((row, rowIndex) => (
                            <StyledTableRow key={row.id || rowIndex} index={rowIndex}>
                                <StyledTableCell>
                                    {rowIndex + 1}
                                </StyledTableCell>
                                <StyledTableCell>
                                    {row['list_name']}
                                </StyledTableCell>
                                <StyledTableCell>
                                    {row['event_count']}
                                </StyledTableCell>
                                <StyledTableCell>
                                    <Tooltip title='Details' placement='top'>
                                        <IconButton onClick={(e) => handleDetails(e, row)}>
                                            <AnalyticsOutlined />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title='Edit' placement='top'>
                                        <IconButton onClick={(e) => handleEdit(e, row)}>
                                            <EditOutlined />
                                        </IconButton>
                                    </Tooltip>
                                    <Tooltip title='Details' placement='top'>
                                        <IconButton onClick={() => handleDelete(row['list_id'])}>
                                            <DeleteOutlined sx={{ color: '#F0001B' }} />
                                        </IconButton>
                                    </Tooltip>
                                </StyledTableCell>
                            </StyledTableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog
                open={open}
                onClose={handleClose}
                fullWidth maxWidth='sm'
                aria-labelledby="event-list-title"
            >
                <DialogTitle id="event-list-title">
                    {type === 'add' ? 'Add New List' : 'Edit List'}
                </DialogTitle>
                <DialogContent>
                    <TextField
                        margin="dense"
                        label="List Name"
                        name="list name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        fullWidth
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button onClick={handleSaveList} autoFocus>
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default EventLists;