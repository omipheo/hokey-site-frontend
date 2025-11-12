import { Add, ArrowBackIos, DeleteOutlined, EditOutlined, OndemandVideoOutlined } from "@mui/icons-material";
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid2, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TextField, Tooltip, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { convertToEmbedLink } from "../utils/youtubeUtils";
import styled from "@emotion/styled";
import axios from 'axios';
import AddButton from "../components/Common/Button";
import { useSnackbar } from "notistack";

const BackButton = styled(Box)(({ theme }) => ({
    position: 'absolute',
    top: '-10px',
    left: '60px',
    display: 'flex',
    alignItems: 'center',
    '&:hover': {
        cursor: 'pointer',
    }
}));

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
}));

const StyledTableRow = styled(TableRow)(({ theme, index }) => ({
    backgroundColor: index % 2 === 0 ? '#F5F5F5' : 'white',
}));

const api_url = process.env.REACT_APP_SERVER_URL;

const Events = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { enqueueSnackbar } = useSnackbar();
    const [listId, setListId] = useState(null);
    const [eventId, setEventId] = useState(null);
    const [data, setData] = useState([]);
    const [videoUrl, setVideoUrl] = useState('');
    const [open, setOpen] = useState(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [link, setLink] = useState('');
    const [type, setType] = useState('add');

    const fetchData = async (listId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(api_url + `lists/events?listId=${listId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 200) {
                setData(response.data);
            }
        } catch (err) {
            console.log(err);
        }
    }

    const handleClickOpen = () => {
        setType('add');
        setOpen(true);
    }

    const handleClose = () => {
        setName('');
        setDescription('');
        setLink('');

        setOpen(false);
    }

    const handleEdit = (row) => {
        setEventId(row['event_id']);
        setName(row['event_name']);
        setDescription(row['event_description']);
        setLink(row['event_link']);
        setType('update');

        setOpen(true);
    }

    const handleDelete = async (eventId) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.delete(api_url + `lists/events/${eventId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 201) {
                await fetchData(listId);

                enqueueSnackbar('Event Removed Successfully!', { variant: 'success' });
            }
        } catch (err) {
            enqueueSnackbar('Error Removing Event', { variant: 'error' });
        }
    }

    const addEvent = async (eventData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(api_url + 'lists/events/add', eventData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                await fetchData(listId);

                enqueueSnackbar('New Event Inserted Successfully!', { variant: 'success' });
            }
        } catch (err) {
            enqueueSnackbar('Error Inserting New Event', { variant: 'error' });
        }
    }

    const updateEvent = async (eventData) => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(api_url + 'lists/events/update', eventData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                }
            });

            if (response.status === 201) {
                await fetchData(listId);

                enqueueSnackbar('Event Updated Successfully!', { variant: 'success' });
            }
        } catch (err) {
            enqueueSnackbar('Error Updating Event', { variant: 'error' });
        }
    }

    const handleSaveEvent = () => {
        let valid = true;

        if (name === '') {
            valid = false;
        } else if (description === '') {
            valid = false;
        } else if (link === '') {
            valid = false;
        }

        if (valid) {
            const eventData = {
                eventId: eventId,
                listId: listId,
                name: name,
                description: description,
                link: link
            };

            if (type === 'add') {
                addEvent(eventData);
            } else if (type === 'update') {
                updateEvent(eventData);
            }

            handleClose();
        }
    }

    useEffect(() => {
        if (location.state) {
            setListId(location.state?.listId);
        } else {
            navigate('/list');
        }
    }, [location.state]);

    useEffect(() => {
        if (listId) {
            fetchData(listId);
        }
    }, [listId]);

    return (
        <Box sx={{ display: 'flex', position: 'relative', flexDirection: 'column', gap: '40px', padding: '40px 60px' }}>
            <BackButton onClick={(e) => { navigate('/list') }}>
                <ArrowBackIos fontSize="small" />
                <Typography variant="p" sx={{ fontFamily: 'Roboto' }}>Back</Typography>
            </BackButton>
            <Grid2 container spacing={4}>
                <Grid2 size={6} sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box sx={{ position: 'relative', paddingBottom: '56.25%', width: '100%', height: 0, overflow: 'hidden' }}>
                        <iframe
                            src={convertToEmbedLink(videoUrl)}
                            title="YouTube video player"
                            style={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                border: 0
                            }}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    </Box>
                </Grid2>
                <Grid2 size={6} sx={{ minHeight: '560px' }}>
                    <Box sx={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '20px', justifyContent: 'end' }}>
                        <AddButton onClick={handleClickOpen}>
                            <Add sx={{ marginRight: '8px' }} />
                            Add an event
                        </AddButton>
                    </Box>
                    <TableContainer component={Paper} sx={{ boxShadow: 'none', maxHeight: '480px' }}>
                        <Table stickyHeader>
                            <StyledTableHead>
                                <TableRow>
                                    <StyledTableCell>#</StyledTableCell>
                                    <StyledTableCell>Event</StyledTableCell>
                                    <StyledTableCell>Description</StyledTableCell>
                                    <StyledTableCell>Actions</StyledTableCell>
                                </TableRow>
                            </StyledTableHead>
                            <TableBody>
                                {data.length === 0 &&
                                    <StyledTableRow index={0}>
                                        <StyledTableCell colSpan={4} style={{ textAlign: 'center', padding: '16px 16px' }}>There is no data in the event list</StyledTableCell>
                                    </StyledTableRow>
                                }
                                {data.map((row, rowIndex) => (
                                    <StyledTableRow
                                        key={row.id || rowIndex}
                                        index={rowIndex}
                                    >
                                        <StyledTableCell>
                                            {rowIndex + 1}
                                        </StyledTableCell>
                                        <StyledTableCell>{row['event_name']}</StyledTableCell>
                                        <StyledTableCell>{row['event_description']}</StyledTableCell>
                                        <StyledTableCell>
                                            <Tooltip title='Video' placement='top'>
                                                <IconButton
                                                    onClick={(e) => { setVideoUrl(row['event_link']); }}
                                                >
                                                    <OndemandVideoOutlined />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='Edit' placement='top'>
                                                <IconButton
                                                    onClick={() => handleEdit(row)}
                                                >
                                                    <EditOutlined />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title='Delete' placement='top'>
                                                <IconButton
                                                    onClick={() => handleDelete(row['event_id'])}
                                                >
                                                    <DeleteOutlined color='error' />
                                                </IconButton>
                                            </Tooltip>
                                        </StyledTableCell>
                                    </StyledTableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Grid2>
            </Grid2>

            <Dialog
                open={open}
                onClose={handleClose}
                fullWidth maxWidth='sm'
                aria-labelledby="event-dialog-title"
            >
                <DialogTitle id="event-dialog-title">
                    Add New Event
                </DialogTitle>
                <DialogContent>
                    <TextField
                        margin="dense"
                        label="Event Name"
                        name="event name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        fullWidth
                    />
                    <TextField
                        margin="dense"
                        label="Event Description"
                        name="event description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        fullWidth
                        multiline
                        rows={2}
                    />
                    <TextField
                        margin="dense"
                        label="Event Link"
                        name="event link"
                        value={link}
                        onChange={(e) => setLink(e.target.value)}
                        fullWidth
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>

                    <Button onClick={handleSaveEvent} autoFocus>
                        Save
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    )
}

export default Events;