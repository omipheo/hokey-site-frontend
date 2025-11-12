import { ArrowBackIos, Style } from "@mui/icons-material";
import { Box, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel, Typography } from "@mui/material";
import { styled } from '@mui/material/styles';
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from 'axios';

const BackButton = styled(Box)(({ theme }) => ({
    zIndex: 10,
    position: 'absolute',
    top: '-10px',
    left: '60px',
    display: 'flex',
    alignItems: 'center',
    '&:hover': {
        cursor: 'pointer',
    }
}));

const MidText = styled(Typography)(({ theme }) => ({
    zIndex: 9,
    position: 'absolute',
    top: '-10px',
    fontFamily: 'Roboto',
    fontWeight: '500',
    color: 'red',
    width: '100%',
    textAlign: 'center',
    textTransform: 'uppercase',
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
    padding: '8px 16px',
}));

const GlossaryCell = styled(TableCell)(({ theme }) => ({
    border: 'none',
    paddingTop: '40px',
    fontFamily: 'Roboto, sans-serif',
    fontSize: '16px',
    lineHeight: '24px',
    borderBottomLeftRadius: '4px',
    borderBottomRightRadius: '4px',
}));

const StyledTableRow = styled(TableRow)(({ theme, index }) => ({
    backgroundColor: index % 2 === 0 ? '#F5F5F5' : 'white',
}));

const Text = styled(Typography)(({ theme }) => ({
    fontFamily: 'Roboto, sans-serif',
}));

const UpperText = styled(Text)(({ theme }) => ({
    textTransform: 'uppercase',
    fontWeight: '500'
}));

const NormalText = styled(Text)(({ theme }) => ({
    fontSize: '14px',
    lineHeight: '16px',
    color: '#5D5D5D',
    textTransform: 'none'
}));

const api_url = process.env.REACT_APP_SERVER_URL;

const columns = ['ID', 'Date', 'Opponent', 'Result', 'SOG', 'SV', 'SV%', 'GA', 'GAA', 'SO'];

const GoalieDetails = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [data, setData] = useState([]);
    const [season, setSeason] = useState('');
    const [goalieId, setGoalieId] = useState(null);
    const [goalieName, setGoalieName] = useState('');

    const fetchGoalieDetails = async (goalieId, season) => {
        try {
            const token = localStorage.getItem('token');

            const query = season === 'all' ? '' : `&season=${season}`;

            const response = await axios.get(api_url + `goalies/details?goalieId=${goalieId}` + query, {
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

    useEffect(() => {
        if (location.state) {
            const season = location.state?.season;
            const goalieId = location.state?.goalieId;
            const goalieName = location.state?.goalieName;

            setSeason(season);
            setGoalieId(goalieId);
            setGoalieName(goalieName);

            fetchGoalieDetails(goalieId, season);
        } else {
            navigate('/goalies');
        }
    }, [location.state]);

    return (
        <Box sx={{ display: 'flex', position: 'relative', flexDirection: 'column', gap: '40px', padding: '40px 60px' }}>
            <BackButton onClick={(e) => { navigate('/goalies') }}>
                <ArrowBackIos fontSize="small" />
                <Typography variant="p" sx={{ fontFamily: 'Roboto' }}>Back</Typography>
            </BackButton>
            <MidText><strong>{goalieName}</strong> Game Totals For {season ? season : 'All'} Season</MidText>

            <TableContainer component={Paper} sx={{ boxShadow: 'none' }}>
                <Table>
                    <StyledTableHead>
                        <TableRow>
                            {columns.map((column, index) => (
                                <StyledTableCell key={index} sx={{ padding: '16px 16px' }}>
                                    {column}
                                </StyledTableCell>
                            ))}
                        </TableRow>
                    </StyledTableHead>
                    <TableBody>
                        {data.length === 0 &&
                            <StyledTableRow index={0}>
                                <StyledTableCell colSpan={10} style={{ textAlign: 'center', padding: '16px 16px' }}>There is no data in the list</StyledTableCell>
                            </StyledTableRow>
                        }
                        {data.map((row, rowIndex) => (
                            <StyledTableRow key={row.id || rowIndex} index={rowIndex}>
                                <StyledTableCell>{rowIndex + 1}</StyledTableCell>
                                <StyledTableCell>{row['game_date']}</StyledTableCell>
                                <StyledTableCell>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <img
                                            style={{ width: 'auto', height: '32px' }}
                                            src={api_url + 'uploads' + row['opponent_team_logo']}
                                            alt='team logo'
                                        />
                                        {row['opponent_team_name']}
                                    </Box>
                                </StyledTableCell>
                                <StyledTableCell>{row['game_result'].charAt(0).toUpperCase() + row['game_result'].slice(1)} {row['home_score']} - {row['visit_score']}</StyledTableCell>
                                <StyledTableCell>{row['shots_against']}</StyledTableCell>
                                <StyledTableCell>{row['shots_saved']}</StyledTableCell>
                                <StyledTableCell>{row['saved_percent']}</StyledTableCell>
                                <StyledTableCell>{row['goals_against']}</StyledTableCell>
                                <StyledTableCell>{row['goals_against_average']}</StyledTableCell>
                                <StyledTableCell>{row['shut_out']}</StyledTableCell>
                            </StyledTableRow>
                        ))}

                        <StyledTableRow index={1}>
                            <GlossaryCell colSpan={11}>
                                <Box sx={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '28px',
                                }}
                                >
                                    <UpperText sx={{ fontSize: '16px', lineHeight: '24px' }} >Glossary</UpperText>

                                    <Box sx={{ display: 'flex', gap: '80px' }}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>SOG: </UpperText>
                                                <NormalText>Shots on Goal</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>SV: </UpperText>
                                                <NormalText>Saves</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>SV%: </UpperText>
                                                <NormalText>SV / SOG</NormalText>
                                            </Box>
                                        </Box>

                                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>GA: </UpperText>
                                                <NormalText>Goals Against</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>GAA: </UpperText>
                                                <NormalText>Goals Against Average</NormalText>
                                            </Box>
                                            <Box sx={{ display: 'flex', gap: '8px' }}>
                                                <UpperText sx={{ fontSize: '14px', lineHeight: '16px' }}>SO: </UpperText>
                                                <NormalText>Shut Out</NormalText>
                                            </Box>
                                        </Box>
                                    </Box>
                                </Box>
                            </GlossaryCell>
                        </StyledTableRow>
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    )
}

export default GoalieDetails;