//this checks and contians the logic to match the prescription requirements with the current inventory list 

export const findLensInInventory = ( eyePrescription, lensType, lensMaterial, inventory) =>{
    if(!eyePrescription) return null;

    return inventory.find(item =>
        item.sph === eyePrescription.sph &&
        item.cyl === eyePrescription.cyl &&
        item.type === lensType &&
        item.material === lensMaterial
    ) || null;
};

//now match the lens requirements acc to prescription for left & right
export const checkInventoryMatch = ( od, os , lensType, lensMaterial, inventory) =>{
    const odLens = findLensInInventory(od, lensType, lensMaterial, inventory);
    const osLens = findLensInInventory(os, lensType, lensMaterial, inventory);
    const sameSku = odLens && osLens && odLens.id === osLens.id;
    
    const odInStock = !!odLens && (sameSku ? odLens.quantity >= 2 : odLens.quantity > 0);
    const osInStock = !!osLens && (sameSku ? osLens.quantity >= 2 : osLens.quantity > 0);

    //calculate the status ofd the invetory 
    let status = "Requirement";
    if(odInStock && osInStock){
        status = "In Stock";
    }else if (odInStock || osInStock){
        status = "Partial Match";
    }else if(!odInStock && !osInStock){
        status = "Procurement Required";
    }
    return {
        status,
        odMatch: !!odInStock,
        osMatch: !!osInStock,
        odDetails: odLens,
        osDetails: osLens,
    };
    
};

//now for the deduction of the stock from inventory 
export const deductInventoryStock = (od, os, lensType, lensMaterial, inventory) =>{
    const updatedInventory = [ ...inventory];

    //for od(right)lens
    const odIndex = updatedInventory.findIndex((item) =>
        item.sph === od.sph &&
        item.cyl === od.cyl &&
        item.type === lensType &&
        item.material === lensMaterial
    );

    if (odIndex !== -1 && updatedInventory[odIndex].quantity > 0) {
        updatedInventory[odIndex] = {
         ...updatedInventory[odIndex],
         quantity: updatedInventory[odIndex].quantity - 1
        };
    }

    //for os(left)lens
    const osIndex = updatedInventory.findIndex(item =>
        item.sph === os.sph &&
        item.cyl === os.cyl &&
        item.type === lensType &&
        item.material === lensMaterial
    );

    //need to double check to avoid double-deducting the exact same lens SKU if OD and OS are identical
     // If OD and OS are the same SKU, we need to make sure we have at least 2 in stock to deduct both,
  // or we deduct twice if indices match.

    if(osIndex !== -1 && updatedInventory[osIndex].quantity >0){
           updatedInventory[osIndex] = {
      ...updatedInventory[osIndex],
      quantity: updatedInventory[osIndex].quantity - 1
     };
    }
    return updatedInventory;
};
