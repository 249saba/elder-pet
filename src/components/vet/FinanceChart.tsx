import React, { useState, useEffect, useMemo } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useApiRequest } from "../utils/backendService/backendCall";
import { handleToastMessage } from "../toastify";
import DotSpinnerSVG from "../other/DotSpinner";

const monthOrder = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function FinanceChart() {
  const [chartMargin, setChartMargin] = useState({
    top: 10,
    right: 30,
    left: 40,
    bottom: 0,
  });

  const [selectedYear, setSelectedYear] = useState<any>();
  const [years, setYears] = useState<number[]>([]);
  const [data, setData] = useState<any>(null);
const[isLoading,setIsLoading]=useState<boolean>(false);
  const { apiRequest } = useApiRequest();


  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setChartMargin({ top: 10, right: 10, left: 20, bottom: 0 });
      } else {
        setChartMargin({ top: 10, right: 30, left: 40, bottom: 0 });
      }
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

 

  useEffect(() => {
    const currentYear = new Date().getFullYear();
    const yearList = [];
    for (let year = currentYear; year >= 1950; year--) {
      yearList.push(year);
    }
    setYears(yearList);
    setSelectedYear(yearList[0]);
  }, []);

  
  useEffect(() => {
    if (!selectedYear) return;
    setIsLoading(true);
    apiRequest(`booking/by-year?year=${selectedYear}`, "GET").then(
      ({ ok, data }) => {
        if (ok && !data?.error) {
         setData(data?.bookingsByMonth || []);
          setIsLoading(false);
        }
        else{
          setData([]);
          handleToastMessage("success",data?.error);
           setIsLoading(false);
        }
      }
    );
  }, [selectedYear]);


const chartData = useMemo(() => {
  if (!data || !Array.isArray(data)) return [];
  return monthOrder.map((m) => {
    const entry = data.find((item) => item.month == m);
    return {
      month: m.slice(0, 3),
      earnings: entry?.revenue || 0,
    };
  });
}, [data]);

  return (
    <div className="rounded-[10px] sm:p-2 lg:p-0">
      {/* Year Dropdown */}
      <div className="flex justify-start ml-5 mb-2">
        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          className="border border-[#7F8C8D1A] rounded-md text-sm px-2 py-1 focus:outline-none cursor-pointer"
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>

      {/* Chart */}
      <div className="h-80 w-full">
        {!isLoading && data? <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={chartMargin}>
            <defs>
              <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#DB7E2D" stopOpacity={1} />
                <stop offset="95%" stopColor="#D9D9D900" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke="none" strokeDasharray="none" />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#888", fontSize: 12 }}
            />

            <Tooltip formatter={(value) => `$${value}`} />

            <Area
              type="monotone"
              dataKey="earnings"
              stroke="#DB7F2D"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorEarnings)"
            />
          </AreaChart>
        </ResponsiveContainer>:!isLoading && !data ?<p className="text-black font-bold text-lg h-full w-full flex items-center justify-center">No Data Found</p>:isLoading?<div className="w-full h-full flex items-center justify-center"><DotSpinnerSVG/></div>:""}
       
      </div>
    </div>
  );
}
