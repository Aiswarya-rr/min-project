"use client";

import { useState, useEffect } from "react";
import { Search, MapPin, Phone, Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from 'sonner';
import { Header } from "@/components/Header";
import { bloodDonorService } from "@/app/backend/blood-donors/blood-donors.service";

interface Donor {
  id: string;
  name: string;
  bloodGroup: string;
  city: string;
  distance: string;
  available: boolean;
  phone: string;
}

const bloodGroups = [
  "All Blood Groups",
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export default function BloodDonorDirectory() {
  const router = useRouter();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchCity, setSearchCity] = useState("Chennai");
  const [selectedBloodGroup, setSelectedBloodGroup] = useState(
    "All Blood Groups",
  );

  useEffect(() => {
    const fetchDonors = async () => {
      const data = await bloodDonorService.getDonors();
      console.log('Fetched donors data:', data);
      if (data) {
        const mappedDonors: Donor[] = data.map(d => ({
          id: d.id,
          name: d.full_name,
          bloodGroup: d.blood_group,
          city: d.city,
          distance: "N/A",
          available: d.available,
          phone: d.phone,
        }));
        setDonors(mappedDonors);
        console.log('Mapped donors:', mappedDonors);
      }
      setLoading(false);
    };
    fetchDonors();
  }, []);

  const filteredDonors = donors.filter((donor) => {
    const matchesBloodGroup =
      selectedBloodGroup === "All Blood Groups" ||
      donor.bloodGroup === selectedBloodGroup;
    const matchesCity = !searchCity || donor.city.toLowerCase().includes(searchCity.toLowerCase());
    return matchesBloodGroup && matchesCity;
  });

  console.log('Filtered donors:', filteredDonors);

  const [contactModal, setContactModal] = useState<{ name: string; phone: string } | null>(null);

  const handleContact = (donor: Donor) => {
    setContactModal({ name: donor.name, phone: donor.phone });
  };

  const copyPhone = async () => {
    if (contactModal) {
      await navigator.clipboard.writeText(contactModal.phone);
      toast.success('Phone number copied!');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a2828] via-[#0d3535] to-[#0a2828] ">
      <Header />

      {/* Hero Section */}
      <section className="relative bg-white">
        <div
          className="relative h-[400px] bg-cover bg-center"
          style={{ backgroundImage: 'url(/images.jpg)' }}
        >
          {/* Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/80 to-transparent"></div>

          {/* Content */}
          <div className="container mx-auto px-6 h-full flex items-center">
            <div className="relative z-10 max-w-2xl">
              {/* Icon */}
              <div className="mb-6 flex items-center space-x-2">
                <Heart className="w-8 h-8 text-red-600 fill-red-600" />
                <div className="flex items-center space-x-1">
                  <div className="w-1 h-8 bg-red-600"></div>
                  <div className="w-1 h-6 bg-red-600"></div>
                  <div className="w-1 h-8 bg-red-600"></div>
                </div>
              </div>

              {/* Heading */}
              <h1 className="text-5xl md:text-6xl font-bold mb-4">
                <span className="text-gray-800">
                  A Drop of water makes Ocean.
                </span>
                <br />
                <span className="text-gray-800">
                  A Unit of{" "}
                </span>
                <span className="text-red-700">
                  Blood SAVES LIFE.
                </span>
              </h1>

              {/* Subtext */}
              <p className="text-xl text-gray-600 mb-8">
                Donate blood and become a hero
              </p>

              {/* Buttons */}
              {/* <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => router.push("/blood-donor/register")}
                  className="px-8 py-4 rounded-full border-2 border-red-700 text-red-700 font-semibold hover:bg-red-50 transition-colors"
                >
                  Be Donor
                </button>
                <button className="px-8 py-4 rounded-full bg-red-700 text-white font-semibold hover:bg-red-800 transition-colors shadow-lg">
                  Find Donor
                </button>
              </div> */}
            </div>

            {/* Active Donors Badge */}
            <div className="absolute top-8 right-8 w-40 h-40 rounded-full bg-red-600 flex flex-col items-center justify-center text-white shadow-2xl">
              <p className="text-3xl font-bold">{donors.length}</p>
              <p className="text-sm">Active Donors</p>
            </div>
          </div>
        </div>
      </section>

      {/* Donor Search Section */}
      <section className="py-16 bg-gradient-to-br from-[#0a2828] via-[#0d3535] to-[#0a2828]">
        <div className="container mx-auto px-6">
          {/* Title */}
          <h2 className="text-4xl font-bold text-red-700 text-center mb-12">
            Find a donor center near you
          </h2>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <input
                type="text"
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                placeholder="Search by city..."
                className="w-full px-6 py-4 pr-12 rounded-full border-2 border-gray-200 focus:outline-none focus:border-red-500 transition-colors text-white"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 p-3 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors">
                <Search className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-4">
              <span className="text-white font-medium">
                Filter by:
              </span>
              <select
                value={selectedBloodGroup}
                onChange={(e) =>
                  setSelectedBloodGroup(e.target.value)
                }
                className="px-6 py-3 rounded-full border-2 border-red-700 text-red-700 font-medium focus:outline-none hover:bg-red-50 transition-colors bg-white"
              >
                {bloodGroups.map((group) => (
                  <option key={group} value={group}>
                    {group === "All Blood Groups"
                      ? "Blood Groups"
                      : group}
                  </option>
                ))}
              </select>
            </div>
            <button className="text-red-700 font-medium hover:underline">
              View All
            </button>
          </div>

          {/* Donor Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDonors.map((donor) => (
              <div
                key={donor.id}
                className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow border border-gray-100"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">
                      {donor.name}
                    </h3>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <MapPin className="w-4 h-4 text-red-600" />
                      <span>{donor.city}</span>
                    </div>
                  </div>
                  {/* Blood Group Badge */}
                  <div className="px-4 py-2 rounded-full bg-red-100 border-2 border-red-600">
                    <span className="text-red-700 font-bold">
                      {donor.bloodGroup}
                    </span>
                  </div>
                </div>

                {/* Distance */}
                <div className="mb-4 flex items-center space-x-2 text-sm text-gray-500">
                  <MapPin className="w-4 h-4" />
                  <span>{donor.distance}</span>
                </div>

                {/* Availability Status */}
                <div className="mb-4">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      donor.available
                        ? "bg-green-100 text-green-700 border border-green-300"
                        : "bg-gray-100 text-gray-600 border border-gray-300"
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full mr-2 ${
                        donor.available
                          ? "bg-green-500"
                          : "bg-gray-400"
                      }`}
                    ></span>
                    {donor.available
                      ? "Available"
                      : "Not Available"}
                  </span>
                </div>

                {/* Contact Button */}
                <button
                  onClick={() => handleContact(donor)}
                  disabled={!donor.available}
                  className={`w-full py-3 rounded-full font-semibold transition-all flex items-center justify-center space-x-2 ${
                    donor.available
                      ? "bg-red-600 text-white hover:bg-red-700 shadow-md hover:shadow-lg"
                      : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
                >
                  <Phone className="w-4 h-4" />
                  <span>Contact</span>
                </button>
              </div>
            ))}
          </div>

          {/* Empty State */}
          {filteredDonors.length === 0 && (
            <div className="text-center py-20">
              <Heart className="w-16 h-16 text-red-600 mx-auto mb-4" />
              <h3 className="text-2xl font-semibold text-yellow-500 mb-2">
                No donors found
              </h3>
              <p className="text-yellow-500">
                Try adjusting your filters
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Contact Modal */}
      {contactModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Contact {contactModal.name}</h3>
            <p className="mb-4">Phone: {contactModal.phone}</p>
            <div className="flex space-x-2">
              <button
                onClick={copyPhone}
                className="flex-1 bg-red-600 text-white py-2 rounded hover:bg-red-700"
              >
                Copy Phone
              </button>
              <button
                onClick={() => setContactModal(null)}
                className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
