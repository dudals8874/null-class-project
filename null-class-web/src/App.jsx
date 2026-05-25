import { useState, useEffect } from 'react';
import axios from 'axios';

function App() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const fetchAllRooms = async () => {
      try {
        const response = await axios.get('http://localhost:3000/api/all-rooms/now');
        if (response.data.success) {
          setRooms(response.data.rooms);
          setCurrentTime(response.data.current_time);
        }
      } catch (error) {
        console.error("데이터를 불러오는 중 에러 발생:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllRooms();
    const interval = setInterval(fetchAllRooms, 60000);
    return () => clearInterval(interval);
  }, []);

  if (loading) return <div style={{ padding: '50px', textAlign: 'center', fontSize: '1.2rem' }}>데이터를 불러오는 중입니다...⏳</div>;

  const emptyCount = rooms.filter(r => r.is_empty).length;

  const groupedRooms = rooms.reduce((acc, room) => {
    if (!acc[room.floor]) {
      acc[room.floor] = [];
    }
    acc[room.floor].push(room);
    return acc;
  }, {});

  // 💡 [변경점 1] sort() 뒤에 reverse()를 붙여서 4층, 3층, 2층, 1층 순서로 내림차순 정렬!
  const sortedFloors = Object.keys(groupedRooms).sort().reverse();

  return (
    // 💡 [변경점 2] 가로 폭(maxWidth)을 900px에서 1400px로 대폭 늘려서 한 화면에 꽉 차게 만듦!
    <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <h1 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '30px', fontSize: '2.2rem' }}>
        🏫 NULL 강의실 실시간 현황
      </h1>
      
      <div style={{ 
        backgroundColor: '#f8f9fa', padding: '20px 30px', borderRadius: '12px', 
        marginBottom: '40px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div>
          <p style={{ margin: '0 0 8px 0', fontSize: '1.1rem', color: '#555' }}>🕒 기준 시간: <strong>{currentTime}</strong></p>
          <p style={{ margin: 0, fontSize: '1.3rem' }}>
            전체: {rooms.length}개 | <span style={{ color: '#28a745', fontWeight: 'bold' }}>사용 가능: {emptyCount}개</span>
          </p>
        </div>
      </div>

      {sortedFloors.map(floor => {
        const floorRooms = groupedRooms[floor];
        const floorEmptyCount = floorRooms.filter(r => r.is_empty).length;

        return (
          <div key={floor} style={{ marginBottom: '50px' }}>
            
            <div style={{ 
              display: 'flex', alignItems: 'flex-end', 
              borderBottom: '3px solid #e0e0e0', paddingBottom: '10px', marginBottom: '20px' 
            }}>
              <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#34495e', marginRight: '15px' }}>
                🏢 {floor}
              </h2>
              <span style={{ fontSize: '1.05rem', color: '#7f8c8d', marginBottom: '3px' }}>
                총 {floorRooms.length}개 중 <strong style={{ color: '#28a745' }}>{floorEmptyCount}개</strong> 사용 가능
              </span>
            </div>

            <div style={{ 
              display: 'grid', 
              // 💡 repeat(4, 1fr)로 설정하면 가로 공간을 4등분해서 정확히 4개씩 배치돼!
              gridTemplateColumns: 'repeat(4, 1fr)', 
              gap: '20px' 
            }}>
              {floorRooms.map((room, index) => (
                <div 
                  key={index} 
                  style={{ 
                    backgroundColor: room.is_empty ? '#e6f4ea' : '#fce8e6',
                    border: `2px solid ${room.is_empty ? '#34a853' : '#ea4335'}`,
                    borderRadius: '12px',
                    padding: '15px', // 패딩을 살짝 줄여서 4열에 최적화
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                    transition: 'all 0.2s ease-in-out',
                    cursor: 'pointer'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <h3 style={{ margin: 0, fontSize: '1.5rem', color: '#2c3e50' }}>{room.room_number}</h3>
                      <span style={{ 
                        backgroundColor: room.is_empty ? '#34a853' : '#ea4335', 
                        color: 'white', 
                        padding: '5px 10px', 
                        borderRadius: '20px',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        letterSpacing: '0.5px'
                      }}>
                        {room.is_empty ? 'EMPTY' : 'IN USE'}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 5px 0', color: '#666', fontSize: '0.95rem' }}>👥 수용 인원: {room.capacity}</p>
                  </div>
                  
                  <div style={{ 
                    marginTop: '15px', 
                    paddingTop: '12px', 
                    borderTop: `2px dashed ${room.is_empty ? '#a8dab5' : '#f4b8b3'}`,
                    fontWeight: 'bold',
                    color: room.is_empty ? '#1e8e3e' : '#c5221f',
                    fontSize: '1rem'
                  }}>
                    {room.subject}
                  </div>
                </div>
              ))}
            </div>

          </div>
        );
      })}
    </div>
  );
}

export default App;