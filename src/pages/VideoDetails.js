import { Box, Grid2, IconButton, Paper, Tab, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tabs, Typography } from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from 'axios';
import { ArrowBackIos } from "@mui/icons-material";
import { styled } from '@mui/material/styles';
import { convertToEmbedLink } from "../utils/youtubeUtils";
import CustomSelectComponent from "../components/Common/Select";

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

const typeMap = {
    'shot': 'Shots On Goal',
    'chance': 'Scoring Chance',
    'goal': 'Goal',
    'turnover': 'Turnover',
    'faceoff': 'Faceoff',
    'penalty': 'Penalty'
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
    if (description.length < 20) {
        return description;
    } else {
        return description.slice(0, 16) + ' ...';
    }
}

const api_url = process.env.REACT_APP_SERVER_URL;

const eventFilters = [
    { value: 'all', label: 'All' },
    { value: 'goal', label: 'Goal' },
    { value: 'shot', label: 'Shots On Goal' },
    { value: 'chance', label: 'Scoring Chance' },
    { value: 'turnover', label: 'Turnover' },
    { value: 'faceoff', label: 'Faceoff' },
    { value: 'penalty', label: 'Penalty' },
];

const VideoDetails = () => {
    const location = useLocation();
    const navigate = useNavigate();

    // const [homeTeam, setHomeTeam] = useState({ id: null, name: 'Team A', logo: '/assets/images/team-logo/default.png' });
    // const [visitTeam, setVisitTeam] = useState({ id: null, name: 'Team B', logo: '/assets/images/team-logo/default.png' });

    const [videoUrl, setVideoUrl] = useState('');
    const [events, setEvents] = useState([]);
    const [eventFilter, setEventFilter] = useState('all');

    const filteredData = useMemo(() => {
        return events.filter(event => {
            if (eventFilter === 'all') {
                return true;
            } else if (eventFilter === 'chance') {
                return event['event_type'] === 'goal' || event['event_type'] === 'chance';
            } else if (eventFilter === 'shot') {
                return event['event_type'] === 'goal' || event['event_type'] === 'shot';
            } else {
                return event['event_type'] === eventFilter;
            }
        });
    }, [events, eventFilter]);

    const fetchEventDetails = async (gameId) => {
        try {
            const token = localStorage.getItem('token');

            const response = await axios.get(api_url + `events?gameId=${gameId}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.status === 200) {
                setEvents(response.data);
            }
        } catch (err) {
            console.log(err);
        }
    }

    useEffect(() => {
        if (location.state) {
            fetchEventDetails(location.state?.gameID);
        } else {
            navigate('/video');
        }
    }, [location.state]);

    return (
        <Box sx={{ display: 'flex', position: 'relative', flexDirection: 'column', gap: '40px', padding: '40px 60px' }}>
            <BackButton onClick={(e) => { navigate('/video') }}>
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
                        <Typography sx={{ fontFamily: 'Roboto' }}>Event:</Typography>
                        <CustomSelectComponent value={eventFilter} options={eventFilters} handleChange={(e) => setEventFilter(e.target.value)} />
                    </Box>
                    <TableContainer component={Paper} sx={{ boxShadow: 'none', maxHeight: '480px' }}>
                        <Table stickyHeader>
                            <StyledTableHead>
                                <TableRow>
                                    <StyledTableCell>Team</StyledTableCell>
                                    <StyledTableCell>Event</StyledTableCell>
                                    <StyledTableCell>Time</StyledTableCell>
                                    <StyledTableCell>Period</StyledTableCell>
                                    <StyledTableCell>Description</StyledTableCell>
                                </TableRow>
                            </StyledTableHead>
                            <TableBody>
                                {filteredData.length === 0 &&
                                    <StyledTableRow index={0}>
                                        <StyledTableCell colSpan={5} style={{ textAlign: 'center', padding: '16px 16px' }}>There is no data in the event list</StyledTableCell>
                                    </StyledTableRow>
                                }
                                {filteredData.map((row, rowIndex) => (
                                    <StyledTableRow
                                        key={row.id || rowIndex}
                                        index={rowIndex}
                                        sx={{
                                            '&:hover': {
                                                cursor: 'pointer'
                                            }
                                        }}
                                        onClick={(e) => { setVideoUrl(row['link']) }}
                                    >
                                        <StyledTableCell sx={{ display: 'flex', alignItems: 'center' }}>
                                            <img
                                                style={{ width: 'auto', height: '32px' }}
                                                src={api_url + 'uploads' + row['team_logo_url']}
                                                alt='team logo'
                                            />
                                        </StyledTableCell>
                                        <StyledTableCell
                                            sx={{
                                                color: getColor(row['event_type']),
                                                fontFamily: 'Roboto',
                                                fontWeight: '500'
                                            }}
                                        >
                                            {typeMap[row['event_type']]}
                                        </StyledTableCell>
                                        <StyledTableCell>{row['minute'] < 10 ? ('0' + row['minute']) : row['minute']}:{row['second'] < 10 ? ('0' + row['second']) : row['second']}</StyledTableCell>
                                        <StyledTableCell>{row['event_type'] === 'faceoff' ? '' : row['event_period']}</StyledTableCell>
                                        <StyledTableCell>{getDescription(row['description'])}</StyledTableCell>
                                    </StyledTableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Grid2>
            </Grid2>
        </Box>
    );
}

export default VideoDetails;