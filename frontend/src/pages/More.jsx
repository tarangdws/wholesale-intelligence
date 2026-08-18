import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/ui/Header';
import { Card, CardContent } from '../components/ui/Card';
import { Users, LogOut, Settings, BarChart } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function More() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  
  const menuItems = [
    { name: 'Suppliers', icon: Users, path: '/suppliers' },
    { name: 'Reports', icon: BarChart, path: '/reports' },
    { name: 'Settings', icon: Settings, path: '/settings' },
    { name: 'Logout', icon: LogOut, textClass: 'text-red-500', action: () => { logout(); navigate('/login'); } },
  ];

  return (
    <div>
      <Header title="More" />
      <div className="p-4 space-y-3">
        {menuItems.map((item, idx) => (
          <Card key={idx} onClick={() => { 
            if (item.path) navigate(item.path); 
            else if (item.action) item.action();
          }}>
            <CardContent className="flex items-center gap-4 p-4">
              <div className={`p-2 rounded-xl bg-slate-100 ${item.textClass || 'text-slate-700'}`}>
                <item.icon size={20} />
              </div>
              <span className={`font-medium ${item.textClass || 'text-slate-900'}`}>{item.name}</span>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
