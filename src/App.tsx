import { Route, Routes, BrowserRouter as Router } from "react-router-dom";
import { LiveCanvas } from "widgets";
import { Home, NotFound, Dashboard } from "pages";
import { SignedIn, SignedOut } from "@clerk/clerk-react";
import { Toaster } from "sonner";

function App() {
  return (
    <div className="h-screen w-screen touch-none">
      <Toaster invert />
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/files" element={<Dashboard />} />
          <Route
            path="/:type/:id"
            element={
              <>
                <SignedIn>
                  <LiveCanvas />
                </SignedIn>
                <SignedOut>
                  <Home />
                </SignedOut>
              </>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
