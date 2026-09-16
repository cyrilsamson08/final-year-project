export const runSimulation = async (req, res) => {
    try {
        const { id, domain } = req.body;
        // Mock returning time-series simulation data
        const data = Array.from({ length: 10 }, (_, i) => ({
            time: `T+${i}s`,
            load: Math.floor(Math.random() * 50) + 50,
            stress: Math.floor(Math.random() * 20) + 10,
        }));
        res.json({ success: true, sequence: data });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
};