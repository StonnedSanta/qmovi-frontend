import { useEffect, useState } from "react";

type Movie = {
  id: number;
  name: string;
  genre: string;
  rating: number;
};

type Show = {
  id: number;
  showTime: string;
  movie: Movie;  // API returns nested movie object
};

type BookingRequest = {
  showId: number;
  seatNumber: number;
};

function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [showTimes, setShowTimes] = useState<Show[]>([]);
  const [loadingShows, setLoadingShows] = useState(false);
  const [bookingShowId, setBookingShowId] = useState<number | null>(null);
  const [seatNumber, setSeatNumber] = useState<string>("");
  const [bookingMessage, setBookingMessage] = useState<string>("");

  // Fetch all movies
  useEffect(() => {
    fetch("http://localhost:8080/movies")
      .then((response) => response.json())
      .then((data) => {
        const moviesArray = Array.isArray(data) ? data : [data];
        setMovies(moviesArray);
      })
      .catch((error) => console.error("Error fetching movies:", error));
  }, []);

  // Fetch show times when a movie is clicked
  const handleMovieClick = async (movie: Movie) => {
    setSelectedMovie(movie);
    setLoadingShows(true);
    setBookingShowId(null);
    setBookingMessage("");
    
    try {
      const response = await fetch("http://localhost:8080/shows");
      const allShows = await response.json();
      const showsArray = Array.isArray(allShows) ? allShows : [allShows];
      
      // Filter shows where the nested movie.id matches
      const movieShows = showsArray.filter((show: Show) => show.movie.id === movie.id);
      setShowTimes(movieShows);
    } catch (error) {
      console.error("Error fetching shows:", error);
      setShowTimes([]);
    } finally {
      setLoadingShows(false);
    }
  };

  // Handle booking
  const handleBooking = async (showId: number) => {
    if (!seatNumber || parseInt(seatNumber) <= 0) {
      setBookingMessage("Please enter a valid seat number");
      return;
    }

    const bookingData: BookingRequest = {
      showId: showId,
      seatNumber: parseInt(seatNumber)
    };

    try {
      const response = await fetch("http://localhost:8080/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(bookingData),
      });

      if (response.ok) {
        const result = await response.json();
        setBookingMessage(`✅ Booking successful! Booking ID: ${result.id || "Confirmed"}`);
        setSeatNumber("");
        setBookingShowId(null);
      } else {
        const error = await response.text();
        setBookingMessage(`❌ Booking failed: ${error}`);
      }
    } catch (error) {
      setBookingMessage(`❌ Error: ${error}`);
    }
  };

  const closeShowTimes = () => {
    setSelectedMovie(null);
    setShowTimes([]);
    setBookingShowId(null);
    setBookingMessage("");
    setSeatNumber("");
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>QMovi 🎬</h1>

      {movies.length === 0 ? (
        <p>Loading movies...</p>
      ) : (
        movies.map((movie) => (
          <div
            key={movie.id}
            style={{
              border: "1px solid #ccc",
              borderRadius: "8px",
              padding: "15px",
              marginBottom: "15px",
              maxWidth: "400px",
            }}
          >
            <a
              onClick={(e) => {
                e.preventDefault();
                handleMovieClick(movie);
              }}
              href="#"
              style={{
                fontSize: "24px",
                fontWeight: "bold",
                color: "#e50914",
                textDecoration: "underline",
                display: "block",
                marginBottom: "10px",
                cursor: "pointer",
              }}
            >
              {movie.name}
            </a>

            <p><strong>Genre:</strong> {movie.genre}</p>
            <p><strong>Rating:</strong> ⭐ {movie.rating}/5</p>
          </div>
        ))
      )}

      {/* Show Times Modal */}
      {selectedMovie && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
          onClick={closeShowTimes}
        >
          <div
            style={{
              backgroundColor: "white",
              borderRadius: "12px",
              padding: "20px",
              maxWidth: "500px",
              width: "90%",
              maxHeight: "80%",
              overflow: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ margin: 0 }}>{selectedMovie.name} - Show Times</h2>
              <button
                onClick={closeShowTimes}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "24px",
                  cursor: "pointer",
                  color: "#999",
                }}
              >
                ✕
              </button>
            </div>

            {loadingShows ? (
              <p>Loading show times...</p>
            ) : showTimes.length === 0 ? (
              <p>No show times available for this movie.</p>
            ) : (
              <div>
                {showTimes.map((show) => (
                  <div
                    key={show.id}
                    style={{
                      border: "1px solid #ddd",
                      borderRadius: "8px",
                      padding: "15px",
                      marginBottom: "10px",
                    }}
                  >
                    {bookingShowId === show.id ? (
                      // Booking form
                      <div>
                        <p><strong>🕐 Show Time:</strong> {show.showTime}</p>
                        <div style={{ marginTop: "10px" }}>
                          <label>
                            <strong>Seat Number:</strong>
                            <input
                              type="number"
                              value={seatNumber}
                              onChange={(e) => setSeatNumber(e.target.value)}
                              placeholder="Enter seat number"
                              style={{
                                marginLeft: "10px",
                                padding: "5px",
                                width: "100px",
                              }}
                            />
                          </label>
                          <div style={{ marginTop: "10px" }}>
                            <button
                              onClick={() => handleBooking(show.id)}
                              style={{
                                backgroundColor: "#28a745",
                                color: "white",
                                border: "none",
                                padding: "8px 16px",
                                borderRadius: "4px",
                                cursor: "pointer",
                                marginRight: "10px",
                              }}
                            >
                              Confirm Booking
                            </button>
                            <button
                              onClick={() => {
                                setBookingShowId(null);
                                setSeatNumber("");
                                setBookingMessage("");
                              }}
                              style={{
                                backgroundColor: "#6c757d",
                                color: "white",
                                border: "none",
                                padding: "8px 16px",
                                borderRadius: "4px",
                                cursor: "pointer",
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                        {bookingMessage && (
                          <p style={{ marginTop: "10px", fontWeight: "bold", color: bookingMessage.includes("✅") ? "green" : "red" }}>
                            {bookingMessage}
                          </p>
                        )}
                      </div>
                    ) : (
                      // Show time display
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                          <strong>🕐 Show Time:</strong> {show.showTime}
                        </div>
                        <button
                          onClick={() => {
                            setBookingShowId(show.id);
                            setBookingMessage("");
                            setSeatNumber("");
                          }}
                          style={{
                            backgroundColor: "#e50914",
                            color: "white",
                            border: "none",
                            padding: "8px 16px",
                            borderRadius: "4px",
                            cursor: "pointer",
                          }}
                        >
                          Book
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;