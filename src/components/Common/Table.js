import React, { useEffect, useState } from 'react';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Box, IconButton, Menu, MenuItem, Tooltip, Modal, } from '@mui/material';
import { styled } from '@mui/material/styles';
import { DeleteOutlined, EditOutlined, MovieOutlined, OndemandVideoOutlined, Style } from '@mui/icons-material';
import { convertToEmbedLink } from '../../utils/youtubeUtils';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';
import { useSnackbar } from 'notistack';
import EventEditDialog from './EventEditDialog';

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

const modalStyle = {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    width: 600,
    bgcolor: 'background.paper',
    boxShadow: 24,
};

const getColor = (text) => {
    if (text === 'goal') {
        return '#94CF7A';
    } else if (text === 'turnover') {
        return '#FF0100';
    } else if (text === 'chance') {
        return '#0D4FD3';
    } else if (text === 'shot') {
        return '#FF5E10';
    } else if (text === 'faceoff') {
        return '#009191';
    } else {
        return '#07080A';
    }
}

const getDescription = (description) => {
    if (!description) {
        return '';
    } else if (description.length < 20) {
        return description;
    } else {
        return description.slice(0, 16) + ' ...';
    }
}

const column = ["ID", "Event", "Time", "Period", "Team", "Player", "Assist", "Description", "Actions"];
const typeMap = {
    'shot': 'Shots On Goal',
    'chance': 'Scoring Chance',
    'goal': 'Goal',
    'turnover': 'Turnover',
    'faceoff': 'Faceoff',
    'penalty': 'Penalty'
};

const api_url = process.env.REACT_APP_SERVER_URL;

const CustomTable = ({ data, homeTeam, visitTeam, edit = true, handleRefresh = null }) => {
    const { enqueueSnackbar } = useSnackbar();
    const [role, setRole] = useState(false);
    const [open, setOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [videoUrl, setVideoUrl] = useState('');
    const [selectedRow, setSelectedRow] = useState({
        event_type: '',
        game_id: null,
        goalie_id: null,
        game_type: ''
    });

    const handleClose = () => setOpen(false);
    const handleEditClose = () => setEditOpen(false);

    const handleEdit = (e, row) => {
        setSelectedRow(row);
        setEditOpen(true);
    }

    const handleDelete = async (e, row) => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.delete(api_url + `events/${row['event_id']}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 201) {
                if (handleRefresh) {
                    handleRefresh();
                }
                
                enqueueSnackbar('Game Event Removed Successfully!', { variant: 'success' });
            }
        } catch (err) {
            console.log(err);
            enqueueSnackbar('Error Removing Game Event', { variant: 'error' });
        }
    }

    useEffect(() => {
        const token = localStorage.getItem('token');

        if (token) {
            const decodedToken = jwtDecode(token);
            const role = decodedToken.role;
            setRole(role === 'admin' || role === 'super');
        }
    }, []);

    return (
        <>
            <TableContainer component={Paper} sx={{ boxShadow: 'none', maxHeight: '480px' }}>
                <Table stickyHeader>
                    <StyledTableHead>
                        <TableRow>
                            {column.map((column, index) => (
                                <StyledTableCell key={index}>{column}</StyledTableCell>
                            ))}
                        </TableRow>
                    </StyledTableHead>
                    <TableBody>
                        {data.length === 0 &&
                            <StyledTableRow index={0}>
                                <StyledTableCell colSpan={12} style={{ textAlign: 'center', padding: '16px 16px' }}>There is no data in the event list</StyledTableCell>
                            </StyledTableRow>
                        }
                        {data.map((row, rowIndex) => (
                            <StyledTableRow key={row.id || rowIndex} index={rowIndex}>
                                <StyledTableCell>{rowIndex + 1}</StyledTableCell>
                                <StyledTableCell sx={{ color: getColor(row['event_type']), fontFamily: 'Roboto', fontWeight: '500' }} >
                                    {typeMap[row['event_type']]}
                                </StyledTableCell>
                                <StyledTableCell>{row['minute'] < 10 ? ('0' + row['minute']) : row['minute']}:{row['second'] < 10 ? ('0' + row['second']) : row['second']}</StyledTableCell>
                                <StyledTableCell>{row['event_type'] === 'faceoff' ? '' : row['event_period']}</StyledTableCell>
                                <StyledTableCell>
                                    {row['team_id'] === homeTeam.id ?
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <img
                                                style={{ width: 'auto', height: '32px' }}
                                                src={homeTeam.logo}
                                                alt='team logo'
                                            />
                                            &nbsp;
                                            {homeTeam.name}
                                        </Box> :
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <img
                                                style={{ width: 'auto', height: '32px' }}
                                                src={visitTeam.logo}
                                                alt='team logo'
                                            />
                                            &nbsp;
                                            {visitTeam.name}
                                        </Box>
                                    }
                                </StyledTableCell>
                                <StyledTableCell>
                                    {row['event_type'] === 'faceoff' && <>
                                        {row['team_id'] === homeTeam.id ? row['event_player_name'] : row['assist_player_name']}
                                    </>}
                                    {row['event_type'] !== 'faceoff' && <>
                                        { row['event_player_name'] }
                                    </>}
                                </StyledTableCell>
                                <StyledTableCell>
                                    {row['event_type'] === 'faceoff' ? '' : (row['event_type'] === 'goal' && row['event_player_name'] !== row['assist_player_name'] ? row['assist_player_name'] : '')}
                                </StyledTableCell>
                                <StyledTableCell>{getDescription(row['description'])}</StyledTableCell>
                                <StyledTableCell>
                                    <Tooltip title='Video' placement='top'>
                                        <IconButton
                                            onClick={(e) => { setVideoUrl(row['link']); setOpen(true); }}
                                        >
                                            <OndemandVideoOutlined />
                                        </IconButton>
                                    </Tooltip>
                                    {role && edit && <>
                                        <Tooltip title='Edit' placement='top'>
                                            <IconButton
                                                onClick={(e) => handleEdit(e, row)}
                                            >
                                                <EditOutlined />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title='Delete' placement='top'>
                                            <IconButton
                                                onClick={(e) => handleDelete(e, row)}
                                            >
                                                <DeleteOutlined color='error' />
                                            </IconButton>
                                        </Tooltip>
                                    </>}
                                </StyledTableCell>
                            </StyledTableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Modal
                open={open}
                onClose={handleClose}
                aria-labelledby="video-modal-title"
                aria-describedby="video-modal-description"
            >
                <Box sx={modalStyle}>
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
                </Box>
            </Modal>

            <EventEditDialog
                open={editOpen} 
                handleClose={handleEditClose} 
                data={selectedRow}
                homeTeam={homeTeam}
                visitTeam={visitTeam}
                handleRefresh={handleRefresh}
            />
        </>
    );
};

export default CustomTable;
