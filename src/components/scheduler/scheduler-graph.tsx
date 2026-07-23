import React, { useMemo } from "react";
import ReactECharts from "echarts-for-react";
// The graph processes individual status-change "events" derived from 
// the condition's time pairs, rather than the raw Condition objects.
interface GraphEvent {
    id: string;
    time: string;
    type: "on" | "off";
    brightness: number;
}

interface SchedulerGraphProps {
    conditions: GraphEvent[];
}

export const SchedulerGraph: React.FC<SchedulerGraphProps> = ({ conditions }) => {
    const chartOption = useMemo(() => {
        const now = new Date();
        now.setSeconds(0);
        now.setMilliseconds(0);
        
        // Chart range: 12:00 today to 12:00 tomorrow
        const startOfChart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0, 0);
        const endOfChart = new Date(startOfChart.getTime() + 24 * 60 * 60 * 1000);

        // Sunset/Sunrise times (mock values matching labels)
        const sunsetTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 20, 41, 0).getTime();
        const sunriseTime = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 6, 5, 0).getTime();

        const parseTime = (timeStr: string) => {
            if (!timeStr) return { h: 0, m: 0 };
            const clean = timeStr.replace(/\s/g, '');
            const isPM = clean.toUpperCase().endsWith('PM');
            const isAM = clean.toUpperCase().endsWith('AM');
            const timeOnly = clean.replace(/[AP]M/gi, '');
            const parts = timeOnly.split(':');
            let h = parseInt(parts[0]) || 0;
            const m = parseInt(parts[1]) || 0;
            
            if (isPM && h !== 12) h += 12;
            if (isAM && h === 12) h = 0;
            
            return { h, m };
        };

        // Convert conditions to graph data
        let graphData = [];
        const validConditions = conditions.filter(c => c && c.time);
        
        // Calculate absolute timestamps within the chart window (startOfChart to endOfChart)
        const events = validConditions.map(cond => {
            const { h, m } = parseTime(cond.time);
            let time = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0).getTime();
            if (time < startOfChart.getTime()) time += 24 * 60 * 60 * 1000;
            return { ...cond, timestamp: time };
        });

        // Sort events chronologically within the window
        const sorted = events.sort((a, b) => a.timestamp - b.timestamp);

        if (sorted.length === 0) {
            // Default behavior: Off until Sunset, On until Sunrise, Off until end
            graphData.push({
                value: [0, startOfChart.getTime(), sunsetTime],
                itemStyle: { color: '#9ea7ad' }
            });
            graphData.push({
                value: [1, sunsetTime, sunriseTime],
                itemStyle: { color: '#ffb822' }
            });
            graphData.push({
                value: [0, sunriseTime, endOfChart.getTime()],
                itemStyle: { color: '#9ea7ad' }
            });
        } else {
            let currentTime = startOfChart.getTime();
            
            // Determine initial state (state of the event that happened most recently BEFORE the start of chart)
            // This is the state of the last event in our sorted cycle.
            let currentState = sorted[sorted.length - 1].type === 'on' ? 1 : 0;

            sorted.forEach((cond) => {
                const eventTime = cond.timestamp;
                
                // Add interval from currentTime to this event
                graphData.push({
                    value: [currentState, currentTime, eventTime],
                    itemStyle: { color: currentState === 1 ? '#ffb822' : '#9ea7ad' }
                });
                
                // Update for next interval
                currentTime = eventTime;
                currentState = cond.type === 'on' ? 1 : 0;
            });

            // Final interval to the end of the chart
            graphData.push({
                value: [currentState, currentTime, endOfChart.getTime()],
                itemStyle: { color: currentState === 1 ? '#ffb822' : '#9ea7ad' }
            });
        }

        return {
            tooltip: {
                trigger: 'item',
                formatter: (params: any) => {
                    const val = params.value;
                    if (!val || val.length < 3) return '';
                    
                    const status = val[0] === 1 ? 'Node ON' : 'Node OFF';
                    const color = val[0] === 1 ? '#ffb822' : '#9ea7ad';
                    const startTime = new Date(val[1]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
                    const endTime = new Date(val[2]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
                    
                    return `
                        <div style="padding: 4px 8px;">
                            <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 4px;">
                                <span style="display: inline-block; width: 8px; height: 8px; border-radius: 50%; background-color: ${color};"></span>
                                <b style="color: #333; font-size: 13px;">${status}</b>
                            </div>
                            <div style="color: #666; font-size: 11px; font-weight: 500;">
                                ${startTime} - ${endTime}
                            </div>
                        </div>
                    `;
                },
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                borderColor: '#e5eaee',
                borderWidth: 1,
                padding: 0,
                textStyle: { color: '#333' },
                extraCssText: 'box-shadow: 0 2px 8px rgba(0,0,0,0.1); border-radius: 6px;'
            },
            grid: {
                top: 0,
                bottom: 40,
                left: 60,
                right: 20,
                containLabel: false
            },
            xAxis: {
                type: 'time',
                min: startOfChart.getTime(),
                max: endOfChart.getTime(),
                axisLabel: {
                    formatter: (value: number) => {
                        const date = new Date(value);
                        return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
                    },
                    color: '#3f4a53',
                    fontSize: 11
                },
                splitLine: { show: false },
                axisLine: { show: false },
                axisTick: { show: false }
            },
            yAxis: {
                type: 'category',
                data: ['Off', 'On'],
                axisLine: { show: false },
                axisTick: { show: false },
                axisLabel: { 
                    color: '#3f4a53', 
                    fontWeight: '600',
                    fontSize: 12,
                    margin: 15
                },
                boundaryGap: false
            },
            series: [
                {
                    type: 'custom',
                    renderItem: (params: any, api: any) => {
                        const start = api.coord([api.value(1), 0]);
                        const end = api.coord([api.value(2), 0]);
                        const fullHeight = params.coordSys.height;

                        return {
                            type: 'rect',
                            shape: {
                                x: start[0],
                                y: params.coordSys.y,
                                width: Math.max(0, end[0] - start[0]),
                                height: fullHeight
                            },
                            style: api.style()
                        };
                    },
                    data: graphData,
                    encode: { x: [1, 2], y: 0 }
                },
                {
                    type: 'custom',
                    renderItem: (_params: any, api: any) => {
                        const time = api.value(1);
                        const coord = api.coord([time, 0.5]);
                        
                        return {
                            type: 'circle',
                            shape: {
                                cx: coord[0],
                                cy: coord[1],
                                r: 4
                            },
                            style: {
                                fill: '#fff',
                                stroke: '#fff',
                                lineWidth: 2,
                                shadowBlur: 4,
                                shadowColor: 'rgba(0,0,0,0.2)'
                            }
                        };
                    },
                    data: graphData.slice(0, -1).map(d => ({ value: [0, d.value[2]] })),
                    z: 10
                },
            ]
        };
    }, [conditions]);

    return (
        <ReactECharts 
            option={chartOption} 
            style={{ height: '300px', width: '100%' }}
            opts={{ renderer: 'svg' }}
        />
    );
};
