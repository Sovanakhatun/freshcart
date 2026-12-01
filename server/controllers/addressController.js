import Address from "../models/Address.js"

const hasValidPostalCodeAndPhone = (address) =>
  /^\d{6}$/.test(String(address?.zipcode ?? '')) &&
  /^\d{10}$/.test(String(address?.phone ?? ''));

// Add Address : /api/address/add
export const addAddress = async(req, res)=>{
  try {
    const userId = req.userId || req.body?.userId;
    const { address } = req.body || {};

    if (!userId || !address) {
      return res.json({ success: false, message: "Invalid data" });
    }

    if (!hasValidPostalCodeAndPhone(address)) {
      return res.status(400).json({ success: false, message: "Postal code must be 6 digits and mobile number must be 10 digits" });
    }

    await Address.create({ ...address, userId })
    res.json({success: true, message: "Address added successfully"})
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
}

// Get Address : /api/address/get
export const getAddress = async(req, res)=>{
  try {
    const userId = req.userId || req.body?.userId;
    if (!userId) {
      return res.json({ success: false, message: "Not Authorized" });
    }

    const addresses = await Address.find({ userId })
    res.json({success: true, addresses})
  } catch (error) {
    console.log(error.message);
    res.json({ success: false, message: error.message });
  }
}

// Update Address : PATCH /api/address/:id
export const updateAddress = async(req, res)=>{
  try {
    const { address } = req.body || {};
    const addressFields = [
      'firstName', 'lastName', 'email', 'street', 'city',
      'state', 'zipcode', 'country', 'phone'
    ];
    const updates = Object.fromEntries(
      addressFields
        .filter((field) => address?.[field] !== undefined)
        .map((field) => [field, address[field]])
    );

    if (
      (updates.zipcode !== undefined && !/^\d{6}$/.test(String(updates.zipcode))) ||
      (updates.phone !== undefined && !/^\d{10}$/.test(String(updates.phone)))
    ) {
      return res.status(400).json({ success: false, message: "Postal code must be 6 digits and mobile number must be 10 digits" });
    }

    const updatedAddress = await Address.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedAddress) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    res.json({ success: true, message: 'Address updated successfully', address: updatedAddress });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
}

// Delete Address : DELETE /api/address/:id
export const deleteAddress = async(req, res)=>{
  try {
    const deletedAddress = await Address.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!deletedAddress) {
      return res.status(404).json({ success: false, message: 'Address not found' });
    }

    res.json({ success: true, message: 'Address deleted successfully' });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ success: false, message: error.message });
  }
}