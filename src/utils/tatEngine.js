//stage order
export const PRODUCTION_STAGES = [
    "Placed",
    "Inventory Check",
    "Lens Cutting",
    "Frame Assembly",
    "Quality Check",
    "Out for Delivery",
    "Delivered",    
];

//progess of stages weight/ percent comolete 
export const STAGE_PROGRESS = {
  "Placed": 0.05,
  "Inventory Check": 0.15,
  "Lens Cutting": 0.40,
  "Frame Assembly": 0.65,
  "Quality Check": 0.85,
  "Out for Delivery": 0.95,
  "Delivered": 1.00
};

//now to calculaye the SLA remaining hours , risk, and status
export const calculateSLA = (order) =>{
    if(order.status === "Delivered"){
        return {
            hoursRemaining: 0,
            riskScore: 0,
            status: "SAFE",
            percentTimeElapsed : 100,
            breached: false
        };
    }

    const now = new Date();
    const created = new Date(order.createdAt);
    const promised = new Date(order.promisedDeliveryDate);
    
    //total time allowed
    const totalTimeAllowed = promised.getTime() - created.getTime(); 
    const timeElapsed = now.getTime() - created.getTime(); 
    const timeLeft = promised.getTime() - now.getTime(); 
    const hoursRemaining = parseFloat((timeLeft / (1000 * 60 * 60)).toFixed(1));
    const percentTimeElapsed = Math.min(100, Math.max(0, (timeElapsed / totalTimeAllowed) * 100));
    const currentProgress = STAGE_PROGRESS[order.status] || 0;

    let breached = now > promised;
    let riskScore;

    if(breached){
        riskScore = 100;
    }else{
        const expectedProgress = percentTimeElapsed / 100;
        const progressDeficit = Math.max(0, expectedProgress - currentProgress);
        // Add penalty for being behind schedule (deficit)
        riskScore = Math.min(99, Math.round(percentTimeElapsed + (progressDeficit * 50)));
    }
  
    let status = "SAFE";
    if (breached) {
        status = "BREACHED";
    } else if (riskScore > 80 || hoursRemaining < 4) {
        status = "CRITICAL";
    } else if (riskScore > 50 || hoursRemaining < 12) {
        status = "WARNING";
    }
    return {
        hoursRemaining,
        riskScore,
        status,
        percentTimeElapsed: Math.round(percentTimeElapsed),
        breached
    };

};
