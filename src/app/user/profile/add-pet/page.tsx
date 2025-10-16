"use client";

import React, { useState } from "react";
import { FaPaw, FaBirthdayCake, FaDog, FaHeartbeat, FaPills } from "react-icons/fa";
import { FiEdit2 } from "react-icons/fi";
import { MdDelete } from "react-icons/md";

export default function CreatePetProfile() {
  const [image, setImage] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    petName: "",
    age: "",
    breed: "",
    condition: "",
    medication: "",
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setImage(imageUrl);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

  };

  return (
    <div className="w-full max-w-md mx-auto p-4 text-Greyscale-900">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="font-semibold text-sm">Create Profile</h2>
          <p className="text-xs text-gray-500 mt-1">
            Enter basic detail. Name, age, breed, health info, and care notes to personalize tracking.
          </p>
        </div>
        <MdDelete className="text-red-500 text-2xl cursor-pointer" />
      </div>

      <div className="relative w-24 h-24 mx-auto mb-6">
        <label htmlFor="imageUpload" className="cursor-pointer">
          <img
            src={
              image ||
              "/Portrait_Placeholder.svg"
            }
            alt="Pet"
            className="rounded-full w-24 h-24 object-cover border border-gray-200"
          />
          <div className="absolute bottom-1 right-1 bg-primary p-1 rounded-full">
            <FiEdit2 className="text-white text-sm" />
          </div>
        </label>
        <input
          id="imageUpload"
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          icon={<FaPaw />}
          placeholder="Pet Name"
          name="petName"
          value={formData.petName}
          onChange={handleChange}
        />
        <InputField
          icon={<FaBirthdayCake />}
          placeholder="Enter Age"
          name="age"
          value={formData.age}
          onChange={handleChange}
        />
        <InputField
          icon={<FaDog />}
          placeholder="Breed"
          name="breed"
          value={formData.breed}
          onChange={handleChange}
        />
        <InputField
          icon={<FaHeartbeat />}
          placeholder="Health Condition"
          name="condition"
          value={formData.condition}
          onChange={handleChange}
        />
        <InputField
          icon={<FaPills />}
          placeholder="Select Medication"
          name="medication"
          value={formData.medication}
          onChange={handleChange}
        />

        <button
          type="submit"
          className="w-full bg-[#DE7C2C] text-white py-2 rounded mt-4 hover:bg-[#c66c24]"
        >
          Save Changes
        </button>
      </form>
    </div>
  );
}

type InputFieldProps = {
  icon: React.ReactNode;
  placeholder: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

const InputField = ({ icon, placeholder, name, value, onChange }: InputFieldProps) => (
  <div className="flex items-center px-4 py-3 bg-gray-100 rounded-md text-sm">
    <div className="text-gray-500 mr-3">{icon}</div>
    <input
      type="text"
      name={name}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full bg-transparent outline-none"
    />
  </div>
);
