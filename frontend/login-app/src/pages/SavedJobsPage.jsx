export default function SavedJobsPage() {
    const savedJobs = [];

    return (
        <div
            style={{
                width: "80vw",
                minHeight: "100vh",
                paddingTop: "40px",
                color: "white",
                display: "flex",
                justifyContent: "center",
                margin: 0,
                boxSizing: "border-box",
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: "1100px",
                    padding: "20px",
                    boxSizing: "border-box",
                }}
            >
                <h1
                    style={{
                        fontSize: "2.5rem",
                        textAlign: "center",
                        marginBottom: "30px",
                        fontWeight: 700,
                    }}
                >
                    Saved Jobs
                </h1>

                {savedJobs.length === 0 && (
                    <div
                        style={{
                            background: "#2a2a2a",
                            padding: "30px",
                            borderRadius: "12px",
                            fontSize: "1.2rem",
                            textAlign: "center",
                            color: "#ccc",
                            width: "100%",
                        }}
                    >
                        You haven't saved any jobs yet.
                    </div>
                )}
            </div>
        </div>
    );
}