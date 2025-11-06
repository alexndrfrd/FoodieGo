import './globals.css';
export const metadata = {
  title: 'FoodieGo',
  description: 'FoodieGo Web'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const NavBar = require('../components/NavBar').default;
  const inter = require('./fonts').inter;
  return (
    <html lang="en">
      <body className={`${inter.className} bg-white text-gray-900`}>
        <header className="sticky top-0 z-30 bg-white border-b border-gray-100">
          <div className="container flex items-center justify-between py-4">
            <h1 className="text-2xl font-bold text-primary">FoodieGo</h1>
            <div className="flex items-center gap-3">
              <NavBar />
            </div>
          </div>
        </header>
        <div className="container">
          {children}
        </div>
      </body>
    </html>
  );
}


