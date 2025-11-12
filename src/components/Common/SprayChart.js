import { Box, Typography } from "@mui/material";
import { useEffect, useRef } from "react";

const colorMap = {
    'goal': '#94CF7A',
    'turnover': '#FF0100',
    'chance': '#0D4FD3',
    'shot': '#FF5E10',
    'faceoff': '#009191',
    'penalty': '#07080A',
};

const SprayChart = ({ team, data, direction = "column" }) => {
    const goalCanvasRef = useRef();
    const rinkCanvasRef = useRef();

    useEffect(() => {
        const goalCanvas = goalCanvasRef.current;
        const rinkCanvas = rinkCanvasRef.current;

        if (goalCanvas) {
            const ctx = goalCanvas.getContext('2d');

            ctx.clearRect(0, 0, goalCanvas.width, goalCanvas.height);

            data.map((item, index) => {
                const goalX = item['goal_x'], goalY = item['goal_y'];
                if (goalX !== null && goalY !== null && item['show_id'] === team.id) {
                    ctx.beginPath();
                    ctx.ellipse(goalX, goalY, 8, 8, 0, 0, 2 * Math.PI);
                    ctx.lineWidth = 2;
                    ctx.strokeStyle = colorMap[item['event_type']];
                    ctx.stroke();

                    ctx.font = "15px Roboto";
                    ctx.textBaseline = 'middle';
                    ctx.textAlign = "center";
                    ctx.fillText(index + 1, goalX, goalY + 1);
                }
            });
        }

        if (rinkCanvas) {
            const ctx = rinkCanvas.getContext('2d');

            ctx.clearRect(0, 0, rinkCanvas.width, rinkCanvas.height);

            data.map((item, index) => {
                const shotX = item['shot_x'], shotY = item['shot_y'];
                if (shotX !== null && shotY !== null && item['show_id'] === team.id) {
                    ctx.beginPath();
                    ctx.ellipse(shotX, shotY, 8, 8, 0, 0, 2 * Math.PI);
                    ctx.lineWidth = 2;
                    ctx.strokeStyle = colorMap[item['event_type']];
                    ctx.stroke();

                    ctx.font = "15px Roboto";
                    ctx.textBaseline = 'middle';
                    ctx.textAlign = "center";
                    ctx.fillText(index + 1, shotX, shotY + 1);
                }
            });
        }
    }, [data, team]);

    return (
        <Box sx={{ display: 'flex', flexDirection: direction, gap: direction === 'column' ? '40px' : '200px', alignItems: 'center' }}>
            {
                direction === 'column' ?
                    <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', color: '#07080A', fonSize: '16px', lineHeight: '24px', textTransform: 'uppercase' }}>
                        {team.name}
                    </Typography>
                    : <></>
            }
            <Box sx={{display: 'flex', flexDirection: "column", gap:'40px', alignItems: 'center'}}>
                {
                    direction !== 'column' ?
                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', color: '#07080A', fonSize: '16px', lineHeight: '24px', textTransform: 'uppercase' }}>
                            goal location
                        </Typography>
                        : <></>
                }
                <Box
                    sx={{
                        backgroundImage: 'url(/assets/images/goal.png)',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        width: '398px',
                        height: '232px'
                    }}
                >
                    <canvas
                        ref={goalCanvasRef}
                        width={398}
                        height={232}
                    />
                </Box>
            </Box>
            <Box sx={{display: 'flex', flexDirection: "column", gap:'40px', alignItems: 'center'}}>
                {
                    direction !== 'column' ?
                        <Typography variant='p' sx={{ fontFamily: 'Roboto', fontWeight: '500', color: '#07080A', fonSize: '16px', lineHeight: '24px', textTransform: 'uppercase' }}>
                            shot location
                        </Typography>
                        : <></>
                }
                <Box
                    sx={{
                        backgroundImage: 'url(/assets/images/rink.png)',
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        width: '428px',
                        height: '232px'
                    }}
                >
                    <canvas
                        ref={rinkCanvasRef}
                        width={428}
                        height={232}
                    />
                </Box>
            </Box>
        </Box>
    );
};

export default SprayChart;