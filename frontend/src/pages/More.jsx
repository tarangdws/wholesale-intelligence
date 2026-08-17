import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/ui/Header';
import { Card, CardContent } from '../components/ui/Card';
import { Users, LogOut, Settings, BarChart } from 'lucide-react';

export function More() {
  const navigate = useNavigate();
  
  const menuItems = [
    { name: 'Suppliers', icon: Users, path: '/suppliers' },
    { name: 'Reports', icon: BarChart },
    { name: 'Settings', icon: Settings },
    { name: 'Logout', icon: LogOut, textClass: 'text-red-500' },
  ];

  return (
    <div>
      <Header title="More" />
      <div className="p-4 space-y-3">
        {menuItems.map((item, idx) => (
          <Card key={idx} onClick={() => { if (item.path) navigate(item.path); }}>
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
